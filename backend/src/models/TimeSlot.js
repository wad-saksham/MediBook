const { query, getClient } = require("../config/database");

class TimeSlot {
  // Get all time slots with availability info
  static async findAll(doctorId = null, date = null) {
    let queryText = `
      SELECT 
        ts.*,
        d.name as doctor_name,
        d.specialization,
        COUNT(a.id) as booked_appointments,
        (ts.max_patients - COUNT(CASE WHEN a.status IN ('PENDING', 'CONFIRMED') THEN 1 END)) as available_spots
      FROM time_slots ts
      INNER JOIN doctors d ON ts.doctor_id = d.id
      LEFT JOIN appointments a ON ts.id = a.time_slot_id
      WHERE ts.start_time > NOW()
    `;

    const params = [];
    let paramCount = 0;

    if (doctorId) {
      paramCount++;
      queryText += ` AND ts.doctor_id = $${paramCount}`;
      params.push(doctorId);
    }

    if (date) {
      paramCount++;
      const startOfDay = new Date(date);
      startOfDay.setHours(0, 0, 0, 0);
      const endOfDay = new Date(date);
      endOfDay.setHours(23, 59, 59, 999);

      queryText += ` AND ts.start_time BETWEEN $${paramCount} AND $${
        paramCount + 1
      }`;
      params.push(startOfDay, endOfDay);
    }

    queryText += `
      GROUP BY ts.id, d.name, d.specialization
      ORDER BY ts.start_time, d.name
    `;

    const result = await query(queryText, params);
    return result.rows;
  }

  // Get time slot by ID with availability
  static async findById(id) {
    const result = await query(
      `
      SELECT 
        ts.*,
        d.name as doctor_name,
        d.specialization,
        d.email as doctor_email,
        COUNT(a.id) as booked_appointments,
        (ts.max_patients - COUNT(CASE WHEN a.status IN ('PENDING', 'CONFIRMED') THEN 1 END)) as available_spots
      FROM time_slots ts
      INNER JOIN doctors d ON ts.doctor_id = d.id
      LEFT JOIN appointments a ON ts.id = a.time_slot_id
      WHERE ts.id = $1
      GROUP BY ts.id, d.name, d.specialization, d.email
    `,
      [id]
    );

    return result.rows[0] || null;
  }

  // Create new time slot
  static async create(slotData) {
    const { doctor_id, start_time, end_time, max_patients } = slotData;

    const result = await query(
      `
      INSERT INTO time_slots (doctor_id, start_time, end_time, max_patients)
      VALUES ($1, $2, $3, $4)
      RETURNING *
    `,
      [doctor_id, start_time, end_time, max_patients]
    );

    return result.rows[0];
  }

  // Create multiple time slots for a doctor
  static async createMultiple(doctorId, slots) {
    const client = await getClient();

    try {
      await client.query("BEGIN");

      const createdSlots = [];

      for (const slot of slots) {
        const result = await client.query(
          `
          INSERT INTO time_slots (doctor_id, start_time, end_time, max_patients)
          VALUES ($1, $2, $3, $4)
          RETURNING *
        `,
          [doctorId, slot.start_time, slot.end_time, slot.max_patients]
        );

        createdSlots.push(result.rows[0]);
      }

      await client.query("COMMIT");
      return createdSlots;
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    } finally {
      client.release();
    }
  }

  // Update time slot
  static async update(id, slotData) {
    const { start_time, end_time, max_patients, is_available } = slotData;

    const result = await query(
      `
      UPDATE time_slots 
      SET start_time = $1, end_time = $2, max_patients = $3, is_available = $4
      WHERE id = $5
      RETURNING *
    `,
      [start_time, end_time, max_patients, is_available, id]
    );

    return result.rows[0];
  }

  // Delete time slot
  static async delete(id) {
    const result = await query(
      `
      DELETE FROM time_slots WHERE id = $1 RETURNING *
    `,
      [id]
    );

    return result.rows[0];
  }

  // Check if slot is available for booking
  static async checkAvailability(slotId) {
    const result = await query(
      `
      SELECT 
        ts.*,
        COUNT(CASE WHEN a.status IN ('PENDING', 'CONFIRMED') THEN 1 END) as booked_count,
        (ts.max_patients - COUNT(CASE WHEN a.status IN ('PENDING', 'CONFIRMED') THEN 1 END)) as available_spots
      FROM time_slots ts
      LEFT JOIN appointments a ON ts.id = a.time_slot_id
      WHERE ts.id = $1 AND ts.is_available = true AND ts.start_time > NOW()
      GROUP BY ts.id
    `,
      [slotId]
    );

    const slot = result.rows[0];
    return slot && slot.available_spots > 0 ? slot : null;
  }

  // Get available slots for a specific doctor and date range
  static async findAvailableSlots(doctorId, startDate, endDate) {
    const result = await query(
      `
      SELECT 
        ts.*,
        d.name as doctor_name,
        d.specialization,
        (ts.max_patients - COUNT(CASE WHEN a.status IN ('PENDING', 'CONFIRMED') THEN 1 END)) as available_spots
      FROM time_slots ts
      INNER JOIN doctors d ON ts.doctor_id = d.id
      LEFT JOIN appointments a ON ts.id = a.time_slot_id
      WHERE ts.doctor_id = $1 
        AND ts.start_time BETWEEN $2 AND $3
        AND ts.is_available = true
        AND ts.start_time > NOW()
      GROUP BY ts.id, d.name, d.specialization
      HAVING (ts.max_patients - COUNT(CASE WHEN a.status IN ('PENDING', 'CONFIRMED') THEN 1 END)) > 0
      ORDER BY ts.start_time
    `,
      [doctorId, startDate, endDate]
    );

    return result.rows;
  }

  // Get slots that need expiry check (PENDING > 2 minutes)
  static async findExpiredPendingSlots() {
    const result = await query(`
      SELECT DISTINCT ts.id, ts.doctor_id, ts.start_time
      FROM time_slots ts
      INNER JOIN appointments a ON ts.id = a.time_slot_id
      WHERE a.status = 'PENDING' 
        AND a.booking_time < NOW() - INTERVAL '2 minutes'
    `);

    return result.rows;
  }
}

module.exports = TimeSlot;
