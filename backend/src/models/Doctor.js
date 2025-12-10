const { query } = require("../config/database");

class Doctor {
  // Get all doctors with their available time slots
  static async findAll() {
    const result = await query(`
      SELECT 
        d.id,
        d.name,
        d.specialization,
        d.email,
        d.phone,
        d.created_at,
        COUNT(ts.id) as total_slots,
        COUNT(CASE WHEN ts.is_available = true THEN 1 END) as available_slots
      FROM doctors d
      LEFT JOIN time_slots ts ON d.id = ts.doctor_id
      GROUP BY d.id, d.name, d.specialization, d.email, d.phone, d.created_at
      ORDER BY d.name
    `);
    return result.rows;
  }

  // Get doctor by ID with time slots
  static async findById(id) {
    const doctorResult = await query(
      `
      SELECT * FROM doctors WHERE id = $1
    `,
      [id]
    );

    if (doctorResult.rows.length === 0) {
      return null;
    }

    const doctor = doctorResult.rows[0];

    // Get time slots for this doctor
    const slotsResult = await query(
      `
      SELECT 
        ts.*,
        COUNT(a.id) as booked_appointments,
        (ts.max_patients - COUNT(CASE WHEN a.status IN ('PENDING', 'CONFIRMED') THEN 1 END)) as available_spots
      FROM time_slots ts
      LEFT JOIN appointments a ON ts.id = a.time_slot_id
      WHERE ts.doctor_id = $1 AND ts.start_time > NOW()
      GROUP BY ts.id
      ORDER BY ts.start_time
    `,
      [id]
    );

    doctor.time_slots = slotsResult.rows;
    return doctor;
  }

  // Create new doctor
  static async create(doctorData) {
    const { name, specialization, email, phone } = doctorData;

    const result = await query(
      `
      INSERT INTO doctors (name, specialization, email, phone)
      VALUES ($1, $2, $3, $4)
      RETURNING *
    `,
      [name, specialization, email, phone]
    );

    return result.rows[0];
  }

  // Update doctor
  static async update(id, doctorData) {
    const { name, specialization, email, phone } = doctorData;

    const result = await query(
      `
      UPDATE doctors 
      SET name = $1, specialization = $2, email = $3, phone = $4, updated_at = CURRENT_TIMESTAMP
      WHERE id = $5
      RETURNING *
    `,
      [name, specialization, email, phone, id]
    );

    return result.rows[0];
  }

  // Delete doctor
  static async delete(id) {
    const result = await query(
      `
      DELETE FROM doctors WHERE id = $1 RETURNING *
    `,
      [id]
    );

    return result.rows[0];
  }

  // Get doctors with available slots for a specific date range
  static async findAvailable(startDate, endDate) {
    const result = await query(
      `
      SELECT DISTINCT
        d.id,
        d.name,
        d.specialization,
        d.email,
        d.phone,
        COUNT(ts.id) as available_slots
      FROM doctors d
      INNER JOIN time_slots ts ON d.id = ts.doctor_id
      LEFT JOIN appointments a ON ts.id = a.time_slot_id AND a.status IN ('PENDING', 'CONFIRMED')
      WHERE ts.start_time BETWEEN $1 AND $2
        AND ts.is_available = true
        AND (ts.max_patients - COUNT(a.id)) > 0
      GROUP BY d.id, d.name, d.specialization, d.email, d.phone
      HAVING COUNT(ts.id) > 0
      ORDER BY d.name
    `,
      [startDate, endDate]
    );

    return result.rows;
  }

  // Search doctors by name or specialization
  static async search(searchTerm) {
    const result = await query(
      `
      SELECT 
        d.*,
        COUNT(ts.id) as total_slots,
        COUNT(CASE WHEN ts.is_available = true THEN 1 END) as available_slots
      FROM doctors d
      LEFT JOIN time_slots ts ON d.id = ts.doctor_id
      WHERE d.name ILIKE $1 OR d.specialization ILIKE $1
      GROUP BY d.id
      ORDER BY d.name
    `,
      [`%${searchTerm}%`]
    );

    return result.rows;
  }
}

module.exports = Doctor;
