const express = require("express");
const router = express.Router();

const doctorController = require("../controllers/doctorController");
const {
  authenticateToken,
  requireAdmin,
  optionalAuth,
} = require("../middleware/auth");
const {
  validateDoctor,
  validateMultipleTimeSlots,
  validateId,
  validateDateRange,
} = require("../middleware/validation");

// @route   GET /api/doctors
// @desc    Get all doctors (with optional search)
// @access  Public
router.get("/", optionalAuth, doctorController.getAllDoctors);

// @route   GET /api/doctors/available
// @desc    Get available doctors for date range
// @access  Public
router.get(
  "/available",
  validateDateRange,
  doctorController.getAvailableDoctors
);

// @route   GET /api/doctors/:id
// @desc    Get doctor by ID with time slots
// @access  Public
router.get("/:id", validateId, doctorController.getDoctorById);

// @route   POST /api/doctors
// @desc    Create new doctor
// @access  Private (Admin only)
router.post(
  "/",
  authenticateToken,
  requireAdmin,
  validateDoctor,
  doctorController.createDoctor
);

// @route   PUT /api/doctors/:id
// @desc    Update doctor
// @access  Private (Admin only)
router.put(
  "/:id",
  authenticateToken,
  requireAdmin,
  validateId,
  validateDoctor,
  doctorController.updateDoctor
);

// @route   DELETE /api/doctors/:id
// @desc    Delete doctor
// @access  Private (Admin only)
router.delete(
  "/:id",
  authenticateToken,
  requireAdmin,
  validateId,
  doctorController.deleteDoctor
);

// @route   GET /api/doctors/:id/time-slots
// @desc    Get doctor's time slots
// @access  Public
router.get("/:id/time-slots", validateId, doctorController.getDoctorTimeSlots);

// @route   POST /api/doctors/:id/time-slots
// @desc    Create time slots for doctor
// @access  Private (Admin only)
router.post(
  "/:id/time-slots",
  authenticateToken,
  requireAdmin,
  validateId,
  validateMultipleTimeSlots,
  doctorController.createDoctorTimeSlots
);

module.exports = router;
