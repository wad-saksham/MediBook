# Patient Appointment Booking System - System Design Document

## 1. High-Level System Architecture

### Overview

The Patient Appointment Booking System is a full-stack web application designed to streamline healthcare appointment scheduling with real-time availability management and robust concurrency handling.

### Architecture Pattern

- **Frontend**: Single Page Application (SPA) using React with TypeScript
- **Backend**: RESTful API using Node.js and Express.js
- **Database**: PostgreSQL with connection pooling
- **State Management**: React Context API
- **Authentication**: JWT-based authentication with mock implementation

### System Components

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Frontend      │    │   Backend API   │    │   Database      │
│   (React/TS)    │◄──►│   (Node.js)     │◄──►│   (PostgreSQL)  │
│                 │    │                 │    │                 │
│ • React Router  │    │ • Express.js    │    │ • Doctors       │
│ • Context API   │    │ • JWT Auth      │    │ • Time Slots    │
│ • Axios         │    │ • Validation    │    │ • Appointments  │
│ • Tailwind CSS  │    │ • Error Handling│    │ • Users         │
└─────────────────┘    └─────────────────┘    └─────────────────┘
```

## 2. Database Design

### Entity Relationship Diagram

```
┌─────────────┐     ┌─────────────┐     ┌─────────────┐     ┌─────────────┐
│   Users     │     │   Doctors   │     │ Time_Slots  │     │Appointments │
├─────────────┤     ├─────────────┤     ├─────────────┤     ├─────────────┤
│ id (PK)     │     │ id (PK)     │     │ id (PK)     │     │ id (PK)     │
│ username    │     │ name        │     │ doctor_id   │────►│time_slot_id │
│ email       │     │ specializ.  │     │ start_time  │     │patient_name │
│ password    │     │ email       │     │ end_time    │     │patient_email│
│ role        │     │ phone       │     │ max_patients│     │ status      │
│ created_at  │     │ created_at  │     │ is_available│     │ booking_time│
└─────────────┘     └─────────────┘     └─────────────┘     │ notes       │
                           │                    │            │ created_at  │
                           └────────────────────┘            └─────────────┘
```

### Table Schemas

#### Doctors Table

```sql
CREATE TABLE doctors (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  specialization VARCHAR(255) NOT NULL,
  email VARCHAR(255) UNIQUE,
  phone VARCHAR(20),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

#### Time Slots Table

```sql
CREATE TABLE time_slots (
  id SERIAL PRIMARY KEY,
  doctor_id INTEGER REFERENCES doctors(id) ON DELETE CASCADE,
  start_time TIMESTAMP NOT NULL,
  end_time TIMESTAMP NOT NULL,
  max_patients INTEGER NOT NULL DEFAULT 1,
  is_available BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(doctor_id, start_time)
);
```

#### Appointments Table

```sql
CREATE TABLE appointments (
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
);
```

### Indexing Strategy

```sql
-- Performance indexes
CREATE INDEX idx_time_slots_doctor_id ON time_slots(doctor_id);
CREATE INDEX idx_time_slots_start_time ON time_slots(start_time);
CREATE INDEX idx_appointments_time_slot_id ON appointments(time_slot_id);
CREATE INDEX idx_appointments_status ON appointments(status);
```

## 3. Concurrency Control Mechanisms

### Problem Statement

Multiple patients attempting to book the same time slot simultaneously could lead to overbooking without proper concurrency control.

### Solution: Database Transactions with Row-Level Locking

#### Implementation

```javascript
// Appointment booking with concurrency control
const createAppointment = async (appointmentData) => {
  const client = await getClient();

  try {
    await client.query("BEGIN");

    // Lock the time slot row to prevent concurrent bookings
    const slotCheck = await client.query(
      `
      SELECT ts.*, COUNT(CASE WHEN a.status IN ('PENDING', 'CONFIRMED') THEN 1 END) as booked_count
      FROM time_slots ts
      LEFT JOIN appointments a ON ts.id = a.time_slot_id
      WHERE ts.id = $1 AND ts.is_available = true AND ts.start_time > NOW()
      GROUP BY ts.id
      FOR UPDATE  -- Row-level lock
    `,
      [time_slot_id]
    );

    // Check availability
    const availableSpots = slot.max_patients - parseInt(slot.booked_count);
    if (availableSpots <= 0) {
      throw new Error("No available spots for this time slot");
    }

    // Create appointment
    const result = await client.query(
      `
      INSERT INTO appointments (time_slot_id, patient_name, patient_email, patient_phone, notes, status)
      VALUES ($1, $2, $3, $4, $5, 'PENDING')
      RETURNING *
    `,
      [time_slot_id, patient_name, patient_email, patient_phone, notes]
    );

    await client.query("COMMIT");
    return result.rows[0];
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};
```

### Key Features

1. **Row-Level Locking**: `FOR UPDATE` clause prevents concurrent access to the same time slot
2. **Transaction Isolation**: Ensures atomicity of availability check and appointment creation
3. **Rollback on Error**: Maintains data consistency if any step fails
4. **Connection Pooling**: Efficient database connection management

## 4. Scaling Considerations

### Database Scaling

#### Horizontal Scaling (Sharding)

```
Shard by Doctor ID:
- Shard 1: doctor_id % 3 = 0
- Shard 2: doctor_id % 3 = 1
- Shard 3: doctor_id % 3 = 2
```

#### Read Replicas

```
Master DB (Write) ──┐
                    ├── Read Replica 1 (Appointments)
                    ├── Read Replica 2 (Doctor Search)
                    └── Read Replica 3 (Analytics)
```

#### Vertical Scaling

- Increase CPU/RAM for database server
- SSD storage for faster I/O operations
- Connection pooling optimization

### Application Scaling

#### Load Balancing

```
Load Balancer
    ├── App Server 1
    ├── App Server 2
    └── App Server 3
```

#### Microservices Architecture (Future)

```
┌─────────────┐  ┌─────────────┐  ┌─────────────┐
│   Doctor    │  │Appointment  │  │Notification │
│  Service    │  │  Service    │  │  Service    │
└─────────────┘  └─────────────┘  └─────────────┘
```

## 5. Caching Strategy

### Application-Level Caching

```javascript
// Redis caching for frequently accessed data
const getDoctors = async () => {
  const cacheKey = "doctors:all";
  const cached = await redis.get(cacheKey);

  if (cached) {
    return JSON.parse(cached);
  }

  const doctors = await Doctor.findAll();
  await redis.setex(cacheKey, 300, JSON.stringify(doctors)); // 5 min cache
  return doctors;
};
```

### Database Query Optimization

```sql
-- Materialized view for appointment statistics
CREATE MATERIALIZED VIEW appointment_stats AS
SELECT
  d.id as doctor_id,
  d.name,
  COUNT(a.id) as total_appointments,
  COUNT(CASE WHEN a.status = 'CONFIRMED' THEN 1 END) as confirmed_count
FROM doctors d
LEFT JOIN time_slots ts ON d.id = ts.doctor_id
LEFT JOIN appointments a ON ts.id = a.time_slot_id
GROUP BY d.id, d.name;

-- Refresh periodically
REFRESH MATERIALIZED VIEW appointment_stats;
```

### Frontend Caching

- React Query for API response caching
- Local Storage for user preferences
- Service Worker for offline functionality

## 6. Message Queue Implementation (Optional)

### Use Cases

1. **Email Notifications**: Appointment confirmations, reminders
2. **SMS Notifications**: Appointment updates
3. **Analytics Events**: User behavior tracking
4. **Background Jobs**: Appointment expiry, cleanup tasks

### Architecture with Redis/Bull Queue

```javascript
// Queue setup
const appointmentQueue = new Queue("appointment processing", {
  redis: { host: "localhost", port: 6379 },
});

// Producer (API endpoint)
appointmentQueue.add("send-confirmation", {
  appointmentId: appointment.id,
  patientEmail: appointment.patient_email,
  type: "confirmation",
});

// Consumer (Background worker)
appointmentQueue.process("send-confirmation", async (job) => {
  const { appointmentId, patientEmail, type } = job.data;
  await sendEmailNotification(patientEmail, type, appointmentId);
});
```

## 7. Security Considerations

### Authentication & Authorization

- JWT tokens with expiration
- Role-based access control (Admin/Patient)
- Password hashing with bcrypt
- Rate limiting to prevent abuse

### Data Protection

- Input validation and sanitization
- SQL injection prevention with parameterized queries
- XSS protection with Content Security Policy
- HTTPS enforcement in production

### API Security

```javascript
// Security middleware stack
app.use(helmet()); // Security headers
app.use(rateLimit({ windowMs: 15 * 60 * 1000, max: 100 })); // Rate limiting
app.use(cors({ origin: process.env.CORS_ORIGIN })); // CORS configuration
```

## 8. Monitoring & Observability

### Application Metrics

- Response time monitoring
- Error rate tracking
- Database connection pool metrics
- Queue processing metrics

### Health Checks

```javascript
app.get("/health", async (req, res) => {
  const checks = {
    database: await checkDatabaseConnection(),
    redis: await checkRedisConnection(),
    queue: await checkQueueHealth(),
  };

  const isHealthy = Object.values(checks).every(
    (check) => check.status === "ok"
  );
  res.status(isHealthy ? 200 : 503).json(checks);
});
```

### Logging Strategy

```javascript
const winston = require("winston");

const logger = winston.createLogger({
  level: "info",
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.json()
  ),
  transports: [
    new winston.transports.File({ filename: "error.log", level: "error" }),
    new winston.transports.File({ filename: "combined.log" }),
  ],
});
```

## 9. Deployment Architecture

### Production Environment

```
Internet
    │
    ▼
┌─────────────┐
│Load Balancer│
│  (Nginx)    │
└─────────────┘
    │
    ▼
┌─────────────┐    ┌─────────────┐    ┌─────────────┐
│  Frontend   │    │  Backend    │    │  Database   │
│  (Vercel)   │    │ (Railway)   │    │(PostgreSQL) │
└─────────────┘    └─────────────┘    └─────────────┘
```

### Environment Configuration

```bash
# Production environment variables
NODE_ENV=production
DATABASE_URL=postgresql://user:pass@host:5432/db
JWT_SECRET=secure_random_string
REDIS_URL=redis://host:6379
CORS_ORIGIN=https://your-frontend-domain.com
```

## 10. Performance Benchmarks

### Target Metrics

- **Response Time**: < 200ms for API calls
- **Throughput**: 1000+ concurrent users
- **Availability**: 99.9% uptime
- **Database**: < 50ms query response time

### Load Testing Results

```bash
# Example load test with Artillery
artillery run --target http://localhost:5000 load-test.yml

# Expected results:
# - 95th percentile response time: < 300ms
# - Error rate: < 0.1%
# - Successful concurrent bookings: 100+
```

## 11. Future Enhancements

### Phase 2 Features

1. **Real-time Updates**: WebSocket integration for live availability
2. **Mobile App**: React Native mobile application
3. **Payment Integration**: Stripe/PayPal for appointment fees
4. **Telemedicine**: Video consultation integration
5. **AI Scheduling**: Smart appointment recommendations

### Technical Improvements

1. **Microservices**: Break down monolith into services
2. **Event Sourcing**: Audit trail for all appointment changes
3. **GraphQL**: More efficient data fetching
4. **Kubernetes**: Container orchestration for scaling
5. **Machine Learning**: Predictive analytics for no-shows

---

This system design provides a robust foundation for a production-ready patient appointment booking system with proper concurrency handling, scalability considerations, and security measures.
