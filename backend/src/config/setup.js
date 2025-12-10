const { query } = require("./database");

const createTables = async () => {
  try {
    console.log("🔧 Setting up database tables...");

    // Create doctors table
    await query(`
      CREATE TABLE IF NOT EXISTS doctors (
        id SERIAL PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        specialization VARCHAR(255) NOT NULL,
        email VARCHAR(255) UNIQUE,
        phone VARCHAR(20),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Create time_slots table
    await query(`
      CREATE TABLE IF NOT EXISTS time_slots (
        id SERIAL PRIMARY KEY,
        doctor_id INTEGER REFERENCES doctors(id) ON DELETE CASCADE,
        start_time TIMESTAMP NOT NULL,
        end_time TIMESTAMP NOT NULL,
        max_patients INTEGER NOT NULL DEFAULT 1,
        is_available BOOLEAN DEFAULT true,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        UNIQUE(doctor_id, start_time)
      )
    `);

    // Create appointments table
    await query(`
      CREATE TABLE IF NOT EXISTS appointments (
        id SERIAL PRIMARY KEY,
        time_slot_id INTEGER REFERENCES time_slots(id) ON DELETE CASCADE,
        patient_name VARCHAR(255) NOT NULL,
        patient_email VARCHAR(255) NOT NULL,
        patient_phone VARCHAR(20),
        status VARCHAR(20) DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'CONFIRMED', 'FAILED', 'CANCELLED')),
        booking_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        confirmed_at TIMESTAMP,
        notes TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Create users table for basic auth
    await query(`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        username VARCHAR(255) UNIQUE NOT NULL,
        email VARCHAR(255) UNIQUE NOT NULL,
        password_hash VARCHAR(255) NOT NULL,
        role VARCHAR(20) DEFAULT 'patient' CHECK (role IN ('admin', 'patient')),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Create indexes for better performance
    await query(`
      CREATE INDEX IF NOT EXISTS idx_time_slots_doctor_id ON time_slots(doctor_id);
    `);

    await query(`
      CREATE INDEX IF NOT EXISTS idx_time_slots_start_time ON time_slots(start_time);
    `);

    await query(`
      CREATE INDEX IF NOT EXISTS idx_appointments_time_slot_id ON appointments(time_slot_id);
    `);

    await query(`
      CREATE INDEX IF NOT EXISTS idx_appointments_status ON appointments(status);
    `);

    // Insert sample data
    console.log("📝 Inserting sample data...");

    // Insert sample doctors
    await query(`
      INSERT INTO doctors (name, specialization, email, phone) VALUES
      ('Dr. Sarah Johnson', 'Cardiology', 'sarah.johnson@hospital.com', '+1-555-0101'),
      ('Dr. Michael Chen', 'Dermatology', 'michael.chen@hospital.com', '+1-555-0102'),
      ('Dr. Emily Rodriguez', 'Pediatrics', 'emily.rodriguez@hospital.com', '+1-555-0103'),
      ('Dr. David Kim', 'Orthopedics', 'david.kim@hospital.com', '+1-555-0104'),
      ('Dr. Lisa Thompson', 'Neurology', 'lisa.thompson@hospital.com', '+1-555-0105')
      ON CONFLICT (email) DO NOTHING
    `);

    // Insert sample time slots for next 7 days
    const doctors = await query("SELECT id FROM doctors LIMIT 5");

    for (const doctor of doctors.rows) {
      for (let day = 0; day < 7; day++) {
        const date = new Date();
        date.setDate(date.getDate() + day);

        // Morning slots (9 AM - 12 PM)
        for (let hour = 9; hour < 12; hour++) {
          const startTime = new Date(date);
          startTime.setHours(hour, 0, 0, 0);
          const endTime = new Date(startTime);
          endTime.setHours(hour + 1, 0, 0, 0);

          await query(
            `
            INSERT INTO time_slots (doctor_id, start_time, end_time, max_patients) VALUES
            ($1, $2, $3, $4)
            ON CONFLICT (doctor_id, start_time) DO NOTHING
          `,
            [doctor.id, startTime, endTime, 3]
          );
        }

        // Afternoon slots (2 PM - 5 PM)
        for (let hour = 14; hour < 17; hour++) {
          const startTime = new Date(date);
          startTime.setHours(hour, 0, 0, 0);
          const endTime = new Date(startTime);
          endTime.setHours(hour + 1, 0, 0, 0);

          await query(
            `
            INSERT INTO time_slots (doctor_id, start_time, end_time, max_patients) VALUES
            ($1, $2, $3, $4)
            ON CONFLICT (doctor_id, start_time) DO NOTHING
          `,
            [doctor.id, startTime, endTime, 3]
          );
        }
      }
    }

    // Insert default admin user (password: admin123)
    const bcrypt = require("bcryptjs");
    const hashedPassword = await bcrypt.hash("admin123", 10);

    await query(
      `
      INSERT INTO users (username, email, password_hash, role) VALUES
      ('admin', 'admin@hospital.com', $1, 'admin')
      ON CONFLICT (email) DO NOTHING
    `,
      [hashedPassword]
    );

    console.log("✅ Database setup completed successfully!");
    console.log("👤 Default admin user created:");
    console.log("   Email: admin@hospital.com");
    console.log("   Password: admin123");

    process.exit(0);
  } catch (error) {
    console.error("❌ Database setup failed:", error);
    process.exit(1);
  }
};

createTables();
