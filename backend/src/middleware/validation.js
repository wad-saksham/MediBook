const { body, param, query } = require("express-validator");

// Doctor validation rules
const validateDoctor = [
  body("name")
    .trim()
    .isLength({ min: 2, max: 255 })
    .withMessage("Doctor name must be between 2 and 255 characters"),

  body("specialization")
    .trim()
    .isLength({ min: 2, max: 255 })
    .withMessage("Specialization must be between 2 and 255 characters"),

  body("email")
    .isEmail()
    .normalizeEmail()
    .withMessage("Please provide a valid email address"),

  body("phone")
    .optional()
    .isMobilePhone()
    .withMessage("Please provide a valid phone number"),
];

// Time slot validation rules
const validateTimeSlot = [
  body("start_time")
    .isISO8601()
    .withMessage("Start time must be a valid ISO 8601 date"),

  body("end_time")
    .isISO8601()
    .withMessage("End time must be a valid ISO 8601 date")
    .custom((endTime, { req }) => {
      if (new Date(endTime) <= new Date(req.body.start_time)) {
        throw new Error("End time must be after start time");
      }
      return true;
    }),

  body("max_patients")
    .isInt({ min: 1, max: 50 })
    .withMessage("Max patients must be between 1 and 50"),
];

// Multiple time slots validation
const validateMultipleTimeSlots = [
  body("slots")
    .isArray({ min: 1 })
    .withMessage("Slots must be a non-empty array"),

  body("slots.*.start_time")
    .isISO8601()
    .withMessage("Each slot must have a valid start time"),

  body("slots.*.end_time")
    .isISO8601()
    .withMessage("Each slot must have a valid end time"),

  body("slots.*.max_patients")
    .isInt({ min: 1, max: 50 })
    .withMessage("Max patients must be between 1 and 50 for each slot"),
];

// Appointment validation rules
const validateAppointment = [
  body("time_slot_id")
    .isInt({ min: 1 })
    .withMessage("Time slot ID must be a valid positive integer"),

  body("patient_name")
    .trim()
    .isLength({ min: 2, max: 255 })
    .withMessage("Patient name must be between 2 and 255 characters"),

  body("patient_email")
    .isEmail()
    .normalizeEmail()
    .withMessage("Please provide a valid patient email address"),

  body("patient_phone")
    .optional()
    .isMobilePhone()
    .withMessage("Please provide a valid phone number"),

  body("notes")
    .optional()
    .isLength({ max: 1000 })
    .withMessage("Notes cannot exceed 1000 characters"),
];

// Appointment status update validation
const validateAppointmentStatus = [
  body("status")
    .isIn(["PENDING", "CONFIRMED", "FAILED", "CANCELLED"])
    .withMessage(
      "Status must be one of: PENDING, CONFIRMED, FAILED, CANCELLED"
    ),

  body("notes")
    .optional()
    .isLength({ max: 1000 })
    .withMessage("Notes cannot exceed 1000 characters"),
];

// Authentication validation rules
const validateLogin = [
  body("email")
    .isEmail()
    .normalizeEmail()
    .withMessage("Please provide a valid email address"),

  body("password")
    .isLength({ min: 6 })
    .withMessage("Password must be at least 6 characters long"),
];

const validateRegister = [
  body("username")
    .trim()
    .isLength({ min: 3, max: 50 })
    .withMessage("Username must be between 3 and 50 characters")
    .matches(/^[a-zA-Z0-9_]+$/)
    .withMessage("Username can only contain letters, numbers, and underscores"),

  body("email")
    .isEmail()
    .normalizeEmail()
    .withMessage("Please provide a valid email address"),

  body("password")
    .isLength({ min: 6 })
    .withMessage("Password must be at least 6 characters long")
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
    .withMessage(
      "Password must contain at least one lowercase letter, one uppercase letter, and one number"
    ),

  body("role")
    .optional()
    .isIn(["admin", "patient"])
    .withMessage("Role must be either admin or patient"),
];

// Mock login validation (simplified)
const validateMockLogin = [
  body("role")
    .optional()
    .isIn(["admin", "patient"])
    .withMessage("Role must be either admin or patient"),
];

// Parameter validation
const validateId = [
  param("id")
    .isInt({ min: 1 })
    .withMessage("ID must be a valid positive integer"),
];

const validateEmail = [
  param("email").isEmail().withMessage("Email must be a valid email address"),
];

// Query parameter validation
const validateDateRange = [
  query("startDate")
    .optional()
    .isISO8601()
    .withMessage("Start date must be a valid ISO 8601 date"),

  query("endDate")
    .optional()
    .isISO8601()
    .withMessage("End date must be a valid ISO 8601 date"),
];

const validatePagination = [
  query("page")
    .optional()
    .isInt({ min: 1 })
    .withMessage("Page must be a positive integer"),

  query("limit")
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage("Limit must be between 1 and 100"),
];

// Custom validation for future dates
const validateFutureDate = (field) => {
  return body(field).custom((value) => {
    const date = new Date(value);
    const now = new Date();
    if (date <= now) {
      throw new Error(`${field} must be in the future`);
    }
    return true;
  });
};

module.exports = {
  validateDoctor,
  validateTimeSlot,
  validateMultipleTimeSlots,
  validateAppointment,
  validateAppointmentStatus,
  validateLogin,
  validateRegister,
  validateMockLogin,
  validateId,
  validateEmail,
  validateDateRange,
  validatePagination,
  validateFutureDate,
};
