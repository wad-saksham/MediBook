// Mock in-memory database for demo purposes
let mockData = {
  doctors: [
    {
      id: 1,
      name: "Sarah Johnson",
      specialization: "Cardiology",
      email: "sarah.johnson@hospital.com",
      phone: "+1-555-0101",
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    },
    {
      id: 2,
      name: "Michael Chen",
      specialization: "Dermatology",
      email: "michael.chen@hospital.com",
      phone: "+1-555-0102",
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    },
    {
      id: 3,
      name: "Emily Rodriguez",
      specialization: "Pediatrics",
      email: "emily.rodriguez@hospital.com",
      phone: "+1-555-0103",
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    },
    {
      id: 4,
      name: "David Kim",
      specialization: "Orthopedics",
      email: "david.kim@hospital.com",
      phone: "+1-555-0104",
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    },
    {
      id: 5,
      name: "Lisa Thompson",
      specialization: "Neurology",
      email: "lisa.thompson@hospital.com",
      phone: "+1-555-0105",
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    },
  ],
  timeSlots: [],
  appointments: [],
  users: [
    {
      id: 1,
      username: "admin",
      email: "admin@hospital.com",
      password_hash:
        "$2b$10$rOzJqQjQjQjQjQjQjQjQjOzJqQjQjQjQjQjQjQjQjQjQjQjQjQjQjQ", // admin123
      role: "admin",
      created_at: new Date().toISOString(),
    },
  ],
};

// Generate time slots for the next 7 days
const generateTimeSlots = () => {
  const slots = [];
  let slotId = 1;

  for (let doctorId = 1; doctorId <= 5; doctorId++) {
    for (let day = 0; day < 7; day++) {
      const date = new Date();
      date.setDate(date.getDate() + day);

      // Morning slots (9 AM - 12 PM)
      for (let hour = 9; hour < 12; hour++) {
        const startTime = new Date(date);
        startTime.setHours(hour, 0, 0, 0);
        const endTime = new Date(startTime);
        endTime.setHours(hour + 1, 0, 0, 0);

        slots.push({
          id: slotId++,
          doctor_id: doctorId,
          start_time: startTime.toISOString(),
          end_time: endTime.toISOString(),
          max_patients: 3,
          is_available: true,
          created_at: new Date().toISOString(),
        });
      }

      // Afternoon slots (2 PM - 5 PM)
      for (let hour = 14; hour < 17; hour++) {
        const startTime = new Date(date);
        startTime.setHours(hour, 0, 0, 0);
        const endTime = new Date(startTime);
        endTime.setHours(hour + 1, 0, 0, 0);

        slots.push({
          id: slotId++,
          doctor_id: doctorId,
          start_time: startTime.toISOString(),
          end_time: endTime.toISOString(),
          max_patients: 3,
          is_available: true,
          created_at: new Date().toISOString(),
        });
      }
    }
  }

  return slots;
};

// Initialize time slots
mockData.timeSlots = generateTimeSlots();

console.log("✅ Connected to mock in-memory database");
console.log(
  `📊 Mock data initialized: ${mockData.doctors.length} doctors, ${mockData.timeSlots.length} time slots`
);

// Mock query function that simulates PostgreSQL responses
const query = async (text, params = []) => {
  const start = Date.now();

  try {
    let result = { rows: [], rowCount: 0 };

    // Parse SQL queries and return mock data
    const sql = text.toLowerCase().trim();

    if (sql.includes("select") && sql.includes("doctors")) {
      if (sql.includes("where id =")) {
        const id = params[0];
        const doctor = mockData.doctors.find((d) => d.id == id);
        result.rows = doctor ? [doctor] : [];
        result.rowCount = result.rows.length;
      } else {
        result.rows = mockData.doctors;
        result.rowCount = result.rows.length;
      }
    } else if (sql.includes("select") && sql.includes("time_slots")) {
      let slots = [...mockData.timeSlots];

      if (sql.includes("where doctor_id =")) {
        const doctorId = params[0];
        slots = slots.filter((s) => s.doctor_id == doctorId);
      }

      if (sql.includes("date(start_time) =")) {
        const date = params[params.length - 1];
        const targetDate = new Date(date).toDateString();
        slots = slots.filter(
          (s) => new Date(s.start_time).toDateString() === targetDate
        );
      }

      result.rows = slots;
      result.rowCount = result.rows.length;
    } else if (sql.includes("select") && sql.includes("appointments")) {
      result.rows = mockData.appointments.map((apt) => {
        const slot = mockData.timeSlots.find((s) => s.id === apt.time_slot_id);
        const doctor = mockData.doctors.find((d) => d.id === slot?.doctor_id);

        return {
          ...apt,
          start_time: slot
            ? new Date(slot.start_time).toTimeString().slice(0, 8)
            : "09:00:00",
          end_time: slot
            ? new Date(slot.end_time).toTimeString().slice(0, 8)
            : "10:00:00",
          appointment_date: slot
            ? new Date(slot.start_time).toISOString().split("T")[0]
            : new Date().toISOString().split("T")[0],
          doctor_name: doctor?.name || "Unknown Doctor",
          specialization: doctor?.specialization || "General",
          doctor_email: doctor?.email || "",
          doctor_phone: doctor?.phone || "",
        };
      });
      result.rowCount = result.rows.length;
    } else if (sql.includes("insert into appointments")) {
      const newAppointment = {
        id: mockData.appointments.length + 1,
        time_slot_id: params[0],
        patient_name: params[1],
        patient_email: params[2],
        patient_phone: params[3] || null,
        status: "PENDING",
        booking_time: new Date().toISOString(),
        notes: params[4] || null,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };

      mockData.appointments.push(newAppointment);
      result.rows = [newAppointment];
      result.rowCount = 1;
    } else if (sql.includes("update appointments")) {
      if (sql.includes("set status =")) {
        const appointmentId = params[params.length - 1];
        const status = params[0];
        const appointment = mockData.appointments.find(
          (a) => a.id == appointmentId
        );

        if (appointment) {
          appointment.status = status;
          appointment.updated_at = new Date().toISOString();
          result.rows = [appointment];
          result.rowCount = 1;
        }
      }
    } else if (sql.includes("select") && sql.includes("users")) {
      result.rows = mockData.users;
      result.rowCount = result.rows.length;
    }

    const duration = Date.now() - start;
    console.log("📊 Mock query executed:", {
      query: text.substring(0, 50) + (text.length > 50 ? "..." : ""),
      duration,
      rows: result.rowCount,
    });

    return result;
  } catch (error) {
    console.error("❌ Mock database query error:", error);
    throw error;
  }
};

// Mock client function
const getClient = async () => {
  return {
    query,
    release: () => {},
    lastQuery: null,
  };
};

module.exports = {
  query,
  getClient,
  pool: null, // No actual pool for mock
};
