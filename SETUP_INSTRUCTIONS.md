# Patient Appointment Booking System - Setup Instructions

## 🚀 Quick Start Guide

This guide will help you set up and run the Patient Appointment Booking System locally and deploy it to production.

## 📋 Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** (v16 or higher) - [Download here](https://nodejs.org/)
- **PostgreSQL** (v12 or higher) - [Download here](https://www.postgresql.org/download/)
- **npm** or **yarn** package manager
- **Git** for version control

## 🏗️ Project Structure

```
patient-appointment-system/
├── backend/                 # Node.js/Express API
│   ├── src/
│   │   ├── controllers/     # Route handlers
│   │   ├── models/         # Database models
│   │   ├── routes/         # API routes
│   │   ├── middleware/     # Custom middleware
│   │   ├── config/         # Database config
│   │   └── utils/          # Helper functions
│   ├── package.json
│   └── server.js
├── frontend/               # React/TypeScript app
│   ├── src/
│   │   ├── components/     # Reusable components
│   │   ├── pages/          # Page components
│   │   ├── context/        # React Context
│   │   ├── services/       # API calls
│   │   ├── types/          # TypeScript types
│   │   └── utils/          # Helper functions
│   ├── package.json
│   └── public/
├── docs/                   # Documentation
├── README.md
└── SETUP_INSTRUCTIONS.md
```

## 🛠️ Local Development Setup

### Step 1: Clone the Repository

```bash
git clone <your-repository-url>
cd patient-appointment-system
```

### Step 2: Database Setup

1. **Install PostgreSQL** and start the service
2. **Create a database**:
   ```sql
   CREATE DATABASE patient_appointments;
   CREATE USER appointment_user WITH PASSWORD 'your_password';
   GRANT ALL PRIVILEGES ON DATABASE patient_appointments TO appointment_user;
   ```

### Step 3: Backend Setup

1. **Navigate to backend directory**:

   ```bash
   cd backend
   ```

2. **Install dependencies**:

   ```bash
   npm install
   ```

3. **Create environment file**:

   ```bash
   cp .env.example .env
   ```

4. **Configure environment variables** in `.env`:

   ```env
   PORT=5000
   NODE_ENV=development

   # Database Configuration
   DB_HOST=localhost
   DB_PORT=5432
   DB_NAME=patient_appointments
   DB_USER=appointment_user
   DB_PASSWORD=your_password

   # JWT Secret
   JWT_SECRET=your_super_secret_jwt_key_here_make_it_long_and_random

   # CORS Origin (Frontend URL)
   CORS_ORIGIN=http://localhost:3000
   ```

5. **Set up database tables and sample data**:

   ```bash
   npm run db:setup
   ```

6. **Start the development server**:

   ```bash
   npm run dev
   ```

   The backend API will be running at `http://localhost:5000`

7. **Verify backend is working**:
   ```bash
   curl http://localhost:5000/health
   ```

### Step 4: Frontend Setup

1. **Open a new terminal** and navigate to frontend directory:

   ```bash
   cd frontend
   ```

2. **Install dependencies**:

   ```bash
   npm install
   ```

3. **Create environment file**:

   ```bash
   cp .env.example .env
   ```

4. **Configure environment variables** in `.env`:

   ```env
   REACT_APP_API_BASE_URL=http://localhost:5000/api
   REACT_APP_APP_NAME=Patient Appointment Booking
   REACT_APP_VERSION=1.0.0
   ```

5. **Start the development server**:

   ```bash
   npm start
   ```

   The frontend will be running at `http://localhost:3000`

## 🧪 Testing the Application

### Backend API Testing

1. **Health Check**:

   ```bash
   curl http://localhost:5000/health
   ```

2. **Get Doctors**:

   ```bash
   curl http://localhost:5000/api/doctors
   ```

3. **Mock Login**:
   ```bash
   curl -X POST http://localhost:5000/api/auth/mock-login \
     -H "Content-Type: application/json" \
     -d '{"role": "admin"}'
   ```

### Frontend Testing

1. Open `http://localhost:3000` in your browser
2. Try the mock login buttons:
   - Click "Patient Demo" for patient access
   - Click "Admin Demo" for admin access
3. Navigate through different pages
4. Test the responsive design on mobile

## 📊 Sample Data

The database setup script creates sample data including:

- **5 Sample Doctors** with different specializations
- **Time Slots** for the next 7 days (9 AM - 12 PM, 2 PM - 5 PM)
- **Default Admin User**:
  - Email: `admin@hospital.com`
  - Password: `admin123`

## 🚀 Production Deployment

### Backend Deployment (Railway/Render)

1. **Create a Railway/Render account**
2. **Create a new project** and connect your GitHub repository
3. **Add environment variables**:

   ```env
   NODE_ENV=production
   PORT=5000
   DB_HOST=your_production_db_host
   DB_PORT=5432
   DB_NAME=your_production_db_name
   DB_USER=your_production_db_user
   DB_PASSWORD=your_production_db_password
   JWT_SECRET=your_super_secure_production_jwt_secret
   CORS_ORIGIN=https://your-frontend-domain.vercel.app
   ```

4. **Set build and start commands**:

   - Build Command: `cd backend && npm install`
   - Start Command: `cd backend && npm start`

5. **Deploy and get your backend URL**

### Database Setup (Production)

1. **Create PostgreSQL database** on your hosting provider
2. **Run database setup**:
   ```bash
   # SSH into your server or use database console
   node src/config/setup.js
   ```

### Frontend Deployment (Vercel/Netlify)

1. **Create a Vercel/Netlify account**
2. **Connect your GitHub repository**
3. **Configure build settings**:

   - Build Command: `cd frontend && npm run build`
   - Output Directory: `frontend/build`
   - Install Command: `cd frontend && npm install`

4. **Add environment variables**:

   ```env
   REACT_APP_API_BASE_URL=https://your-backend-domain.railway.app/api
   REACT_APP_APP_NAME=Patient Appointment Booking
   REACT_APP_VERSION=1.0.0
   ```

5. **Deploy and get your frontend URL**

## 🔧 Environment Variables Reference

### Backend Environment Variables

| Variable      | Description           | Example                       |
| ------------- | --------------------- | ----------------------------- |
| `PORT`        | Server port           | `5000`                        |
| `NODE_ENV`    | Environment           | `development` or `production` |
| `DB_HOST`     | Database host         | `localhost`                   |
| `DB_PORT`     | Database port         | `5432`                        |
| `DB_NAME`     | Database name         | `patient_appointments`        |
| `DB_USER`     | Database user         | `appointment_user`            |
| `DB_PASSWORD` | Database password     | `secure_password`             |
| `JWT_SECRET`  | JWT signing secret    | `your_jwt_secret_key`         |
| `CORS_ORIGIN` | Frontend URL for CORS | `http://localhost:3000`       |

### Frontend Environment Variables

| Variable                 | Description      | Example                       |
| ------------------------ | ---------------- | ----------------------------- |
| `REACT_APP_API_BASE_URL` | Backend API URL  | `http://localhost:5000/api`   |
| `REACT_APP_APP_NAME`     | Application name | `Patient Appointment Booking` |
| `REACT_APP_VERSION`      | App version      | `1.0.0`                       |

## 🐛 Troubleshooting

### Common Issues

1. **Database Connection Error**:

   ```
   Error: connect ECONNREFUSED 127.0.0.1:5432
   ```

   - Ensure PostgreSQL is running
   - Check database credentials in `.env`
   - Verify database exists

2. **CORS Error**:

   ```
   Access to fetch at 'http://localhost:5000/api/doctors' from origin 'http://localhost:3000' has been blocked by CORS policy
   ```

   - Check `CORS_ORIGIN` in backend `.env`
   - Ensure frontend URL matches exactly

3. **JWT Token Error**:

   ```
   JsonWebTokenError: invalid token
   ```

   - Check `JWT_SECRET` is set in backend `.env`
   - Clear browser localStorage and login again

4. **Build Errors**:
   ```
   Module not found: Can't resolve 'lucide-react'
   ```
   - Run `npm install` in the respective directory
   - Delete `node_modules` and `package-lock.json`, then reinstall

### Debug Commands

```bash
# Check if backend is running
curl http://localhost:5000/health

# Check database connection
psql -h localhost -U appointment_user -d patient_appointments -c "SELECT COUNT(*) FROM doctors;"

# View backend logs
cd backend && npm run dev

# View frontend logs
cd frontend && npm start

# Check environment variables
cd backend && node -e "console.log(process.env)"
```

## 📝 API Documentation

### Authentication Endpoints

- `POST /api/auth/login` - User login
- `POST /api/auth/mock-login` - Mock login for demo
- `GET /api/auth/profile` - Get user profile
- `GET /api/auth/verify` - Verify JWT token

### Doctor Endpoints

- `GET /api/doctors` - Get all doctors
- `GET /api/doctors/:id` - Get doctor by ID
- `POST /api/doctors` - Create doctor (Admin only)
- `PUT /api/doctors/:id` - Update doctor (Admin only)
- `DELETE /api/doctors/:id` - Delete doctor (Admin only)
- `GET /api/doctors/:id/time-slots` - Get doctor's time slots
- `POST /api/doctors/:id/time-slots` - Create time slots (Admin only)

### Appointment Endpoints

- `GET /api/appointments` - Get appointments
- `GET /api/appointments/:id` - Get appointment by ID
- `POST /api/appointments` - Book appointment
- `PUT /api/appointments/:id/status` - Update status (Admin only)
- `PUT /api/appointments/:id/cancel` - Cancel appointment
- `GET /api/appointments/patient/:email` - Get patient appointments
- `GET /api/appointments/upcoming` - Get upcoming appointments
- `GET /api/appointments/stats` - Get appointment statistics

## 🎯 Next Steps

After successful setup:

1. **Complete the remaining frontend pages**:

   - Doctors listing page with search and filters
   - Booking page with time slot selection
   - Appointments management page
   - Admin dashboard with full CRUD operations

2. **Add advanced features**:

   - Real-time updates with WebSockets
   - Email notifications
   - Payment integration
   - Mobile responsiveness improvements

3. **Performance optimization**:

   - Add caching layer (Redis)
   - Implement database indexing
   - Add API rate limiting
   - Optimize bundle size

4. **Testing**:
   - Unit tests for backend APIs
   - Integration tests for booking flow
   - Frontend component tests
   - End-to-end testing with Cypress

## 📞 Support

If you encounter any issues:

1. Check the troubleshooting section above
2. Review the logs for error messages
3. Ensure all environment variables are set correctly
4. Verify database connectivity and sample data

## 🎉 Success!

If everything is set up correctly, you should have:

- ✅ Backend API running on `http://localhost:5000`
- ✅ Frontend app running on `http://localhost:3000`
- ✅ Database with sample doctors and time slots
- ✅ Mock authentication working
- ✅ Basic navigation and UI components

You're now ready to complete the remaining features and deploy to production!
