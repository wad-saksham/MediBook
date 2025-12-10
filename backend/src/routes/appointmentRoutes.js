const express = require("express");
const router = express.Router();

const appointmentController = require("../controllers/appointmentController");
const {
  authenticateToken,
  requireAdmin,
  optionalAuth,
  requireOwnershipOrAdmin,
} = require("../middleware/auth");
const {
  validateAppointment,
  validateAppointmentStatus,
  validateId,
  validateEmail,
} = require("../middleware/validation");

// @route   GET /api/appointments
// @desc    Get all appointments with filters
// @access  Private (Admin) / Public with filters
router.get("/", optionalAuth, appointmentController.getAllAppointments);

// @route   GET /api/appointments/upcoming
// @desc    Get upcoming appointments
// @access  Public
router.get("/upcoming", appointmentController.getUpcomingAppointments);

// @route   GET /api/appointments/stats
// @desc    Get appointment statistics
// @access  Private (Admin)
router.get(
  "/stats",
  authenticateToken,
  requireAdmin,
  appointmentController.getAppointmentStats
);

// @route   POST /api/appointments/expire-pending
// @desc    Expire pending appointments (background job)
// @access  Private (Admin)
router.post(
  "/expire-pending",
  authenticateToken,
  requireAdmin,
  appointmentController.expirePendingAppointments
);

// @route   GET /api/appointments/patient/:email
// @desc    Get appointments for a specific patient
// @access  Private (Patient own data or Admin)
router.get(
  "/patient/:email",
  authenticateToken,
  requireOwnershipOrAdmin,
  validateEmail,
  appointmentController.getPatientAppointments
);

// @route   GET /api/appointments/:id
// @desc    Get appointment by ID
// @access  Public
router.get("/:id", validateId, appointmentController.getAppointmentById);

// @route   POST /api/appointments
// @desc    Create new appointment (book appointment)
// @access  Public
router.post("/", validateAppointment, appointmentController.createAppointment);

// @route   PUT /api/appointments/:id/status
// @desc    Update appointment status
// @access  Private (Admin)
router.put(
  "/:id/status",
  authenticateToken,
  requireAdmin,
  validateId,
  validateAppointmentStatus,
  appointmentController.updateAppointmentStatus
);

// @route   PUT /api/appointments/:id/cancel
// @desc    Cancel appointment
// @access  Public (Patient) / Private (Admin)
router.put(
  "/:id/cancel",
  optionalAuth,
  validateId,
  appointmentController.cancelAppointment
);

// @route   DELETE /api/appointments/:id
// @desc    Delete appointment
// @access  Private (Admin only)
router.delete(
  "/:id",
  authenticateToken,
  requireAdmin,
  validateId,
  appointmentController.deleteAppointment
);

module.exports = router;
