const { query, getClient } = require("../config/database");

class Appointment {
  // Get all appointments with doctor and time slot info
  static async findAll(filters = {}) {
    let queryText = `
      SELECT 
        a.*,
        ts.start_time,
        ts.end_time,
        d.name as doctor_name,
        d.specialization,
        d.email as doctor_email
      FROM appointments a
      INNER JOIN time_slots ts ON a.time_slot_id = ts.id
      INNER JOIN doctors d ON ts.doctor_id = d.id
      WHERE 1=1
    `;

    const params = [];
    let paramCount = 0;

    if (filters.status) {
      paramCount++;
      queryText += ` AND a.status = $${paramCount}`;
      params.push(filters.status);
    }

    if (filters.doctorId) {
      paramCount++;
      queryText += ` AND ts.doctor_id = $${paramCount}`;
      params.push(filters.doctorId);
    }

    if (filters.patientEmail) {
      paramCount++;
      queryText += ` AND a.patient_email = $${paramCount}`;
      params.push(filters.patientEmail);
    }

    if (filters.date) {
      paramCount++;
      const startOfDay = new Date(filters.date);
      startOfDay.setHours(0, 0, 0, 0);
      const endOfDay = new Date(filters.date);
      endOfDay.setHours(23, 59, 59, 999);

      queryText += ` AND ts.start_time BETWEEN $${paramCount} AND $${
        paramCount + 1
      }`;
      params.push(startOfDay, endOfDay);
    }

    queryText += ` ORDER BY ts.start_time DESC, a.created_at DESC`;

    const result = await query(queryText, params);
    return result.rows;
  }

  // Get appointment by ID
  static async findById(id) {
    const result = await query(
      `
      SELECT 
        a.*,
        ts.start_time,
        ts.end_time,
        ts.max_patients,
        d.name as doctor_name,
        d.specialization,
        d.email as doctor_email,
        d.phone as doctor_phone
      FROM appointments a
      INNER JOIN time_slots ts ON a.time_slot_id = ts.id
      INNER JOIN doctors d ON ts.doctor_id = d.id
      WHERE a.id = $1
    `,
      [id]
    );

    return result.rows[0] || null;
  }

  // Create new appointment with concurrency control
  static async create(appointmentData) {
    const { time_slot_id, patient_name, patient_email, patient_phone, notes } =
      appointmentData;

    const client = await getClient();

    try {
      await client.query("BEGIN");

      // Lock the time slot row to prevent concurrent bookings
      const slotCheck = await client.query(
        `
        SELECT 
          ts.*,
          COUNT(CASE WHEN a.status IN ('PENDING', 'CONFIRMED') THEN 1 END) as booked_count
        FROM time_slots ts
        LEFT JOIN appointments a ON ts.id = a.time_slot_id
        WHERE ts.id = $1 AND ts.is_available = true AND ts.start_time > NOW()
        GROUP BY ts.id
        FOR UPDATE
      `,
        [time_slot_id]
      );

      if (slotCheck.rows.length === 0) {
        throw new Error("Time slot not found or not available");
      }

      const slot = slotCheck.rows[0];
      const availableSpots = slot.max_patients - parseInt(slot.booked_count);

      if (availableSpots <= 0) {
        throw new Error("No available spots for this time slot");
      }

      // Check if patient already has an appointment for this slot
      const existingAppointment = await client.query(
        `
        SELECT id FROM appointments 
        WHERE time_slot_id = $1 AND patient_email = $2 AND status IN ('PENDING', 'CONFIRMED')
      `,
        [time_slot_id, patient_email]
      );

      if (existingAppointment.rows.length > 0) {
        throw new Error(
          "Patient already has an appointment for this time slot"
        );
      }

      // Create the appointment
      const result = await client.query(
        `
        INSERT INTO appointments (time_slot_id, patient_name, patient_email, patient_phone, notes, status)
        VALUES ($1, $2, $3, $4, $5, 'PENDING')
        RETURNING *
      `,
        [time_slot_id, patient_name, patient_email, patient_phone, notes]
      );

      await client.query("COMMIT");

      // Return appointment with additional info
      const appointment = await this.findById(result.rows[0].id);
      return appointment;
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    } finally {
      client.release();
    }
  }

  // Update appointment status
  static async updateStatus(id, status, notes = null) {
    const validStatuses = ["PENDING", "CONFIRMED", "FAILED", "CANCELLED"];

    if (!validStatuses.includes(status)) {
      throw new Error("Invalid appointment status");
    }

    let queryText = `
      UPDATE appointments 
      SET status = $1, updated_at = CURRENT_TIMESTAMP
    `;
    let params = [status];
    let paramCount = 1;

    if (status === "CONFIRMED") {
      queryText += `, confirmed_at = CURRENT_TIMESTAMP`;
    }

    if (notes !== null) {
      paramCount++;
      queryText += `, notes = $${paramCount}`;
      params.push(notes);
    }

    paramCount++;
    queryText += ` WHERE id = $${paramCount} RETURNING *`;
    params.push(id);

    const result = await query(queryText, params);
    return result.rows[0];
  }

  // Cancel appointment
  static async cancel(id, reason = null) {
    const result = await query(
      `
      UPDATE appointments 
      SET status = 'CANCELLED', 
          notes = COALESCE($2, notes),
          updated_at = CURRENT_TIMESTAMP
      WHERE id = $1 AND status IN ('PENDING', 'CONFIRMED')
      RETURNING *
    `,
      [id, reason]
    );

    return result.rows[0];
  }

  // Get appointments for a specific patient
  static async findByPatientEmail(email) {
    const result = await query(
      `
      SELECT 
        a.*,
        ts.start_time,
        ts.end_time,
        d.name as doctor_name,
        d.specialization,
        d.email as doctor_email
      FROM appointments a
      INNER JOIN time_slots ts ON a.time_slot_id = ts.id
      INNER JOIN doctors d ON ts.doctor_id = d.id
      WHERE a.patient_email = $1
      ORDER BY ts.start_time DESC
    `,
      [email]
    );

    return result.rows;
  }

  // Get upcoming appointments
  static async findUpcoming(limit = 10) {
    const result = await query(
      `
      SELECT 
        a.*,
        ts.start_time,
        ts.end_time,
        d.name as doctor_name,
        d.specialization
      FROM appointments a
      INNER JOIN time_slots ts ON a.time_slot_id = ts.id
      INNER JOIN doctors d ON ts.doctor_id = d.id
      WHERE ts.start_time > NOW() AND a.status IN ('PENDING', 'CONFIRMED')
      ORDER BY ts.start_time ASC
      LIMIT $1
    `,
      [limit]
    );

    return result.rows;
  }

  // Expire pending appointments (called by background job)
  static async expirePendingAppointments() {
    const result = await query(`
      UPDATE appointments 
      SET status = 'FAILED', 
          notes = COALESCE(notes || ' | ', '') || 'Automatically expired after 2 minutes',
          updated_at = CURRENT_TIMESTAMP
      WHERE status = 'PENDING' 
        AND booking_time < NOW() - INTERVAL '2 minutes'
      RETURNING id, patient_email, patient_name
    `);

    return result.rows;
  }

  // Get appointment statistics
  static async getStats(doctorId = null) {
    let queryText = `
      SELECT 
        COUNT(*) as total_appointments,
        COUNT(CASE WHEN status = 'CONFIRMED' THEN 1 END) as confirmed,
        COUNT(CASE WHEN status = 'PENDING' THEN 1 END) as pending,
        COUNT(CASE WHEN status = 'FAILED' THEN 1 END) as failed,
        COUNT(CASE WHEN status = 'CANCELLED' THEN 1 END) as cancelled
      FROM appointments a
      INNER JOIN time_slots ts ON a.time_slot_id = ts.id
    `;

    const params = [];
    if (doctorId) {
      queryText += ` WHERE ts.doctor_id = $1`;
      params.push(doctorId);
    }

    const result = await query(queryText, params);
    return result.rows[0];
  }

  // Delete appointment (admin only)
  static async delete(id) {
    const result = await query(
      `
      DELETE FROM appointments WHERE id = $1 RETURNING *
    `,
      [id]
    );

    return result.rows[0];
  }
}

module.exports = Appointment;
