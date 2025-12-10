const { validationResult } = require("express-validator");
const Doctor = require("../models/Doctor");
const TimeSlot = require("../models/TimeSlot");

// Get all doctors
const getAllDoctors = async (req, res) => {
  try {
    const { search } = req.query;

    let doctors;
    if (search) {
      doctors = await Doctor.search(search);
    } else {
      doctors = await Doctor.findAll();
    }

    res.json({
      success: true,
      data: doctors,
      message: `Found ${doctors.length} doctors`,
    });
  } catch (error) {
    console.error("Error fetching doctors:", error);
    res.status(500).json({
      success: false,
      error: "Failed to fetch doctors",
      message: error.message,
    });
  }
};

// Get doctor by ID with time slots
const getDoctorById = async (req, res) => {
  try {
    const { id } = req.params;
    const doctor = await Doctor.findById(id);

    if (!doctor) {
      return res.status(404).json({
        success: false,
        error: "Doctor not found",
        message: `No doctor found with ID ${id}`,
      });
    }

    res.json({
      success: true,
      data: doctor,
      message: "Doctor retrieved successfully",
    });
  } catch (error) {
    console.error("Error fetching doctor:", error);
    res.status(500).json({
      success: false,
      error: "Failed to fetch doctor",
      message: error.message,
    });
  }
};

// Create new doctor
const createDoctor = async (req, res) => {
  try {
    // Check validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        error: "Validation failed",
        details: errors.array(),
      });
    }

    const doctorData = req.body;
    const doctor = await Doctor.create(doctorData);

    res.status(201).json({
      success: true,
      data: doctor,
      message: "Doctor created successfully",
    });
  } catch (error) {
    console.error("Error creating doctor:", error);

    // Handle unique constraint violation
    if (error.code === "23505") {
      return res.status(409).json({
        success: false,
        error: "Doctor already exists",
        message: "A doctor with this email already exists",
      });
    }

    res.status(500).json({
      success: false,
      error: "Failed to create doctor",
      message: error.message,
    });
  }
};

// Update doctor
const updateDoctor = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        error: "Validation failed",
        details: errors.array(),
      });
    }

    const { id } = req.params;
    const doctorData = req.body;

    const doctor = await Doctor.update(id, doctorData);

    if (!doctor) {
      return res.status(404).json({
        success: false,
        error: "Doctor not found",
        message: `No doctor found with ID ${id}`,
      });
    }

    res.json({
      success: true,
      data: doctor,
      message: "Doctor updated successfully",
    });
  } catch (error) {
    console.error("Error updating doctor:", error);
    res.status(500).json({
      success: false,
      error: "Failed to update doctor",
      message: error.message,
    });
  }
};

// Delete doctor
const deleteDoctor = async (req, res) => {
  try {
    const { id } = req.params;
    const doctor = await Doctor.delete(id);

    if (!doctor) {
      return res.status(404).json({
        success: false,
        error: "Doctor not found",
        message: `No doctor found with ID ${id}`,
      });
    }

    res.json({
      success: true,
      data: doctor,
      message: "Doctor deleted successfully",
    });
  } catch (error) {
    console.error("Error deleting doctor:", error);
    res.status(500).json({
      success: false,
      error: "Failed to delete doctor",
      message: error.message,
    });
  }
};

// Get available doctors for a date range
const getAvailableDoctors = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;

    if (!startDate || !endDate) {
      return res.status(400).json({
        success: false,
        error: "Missing required parameters",
        message: "Both startDate and endDate are required",
      });
    }

    const doctors = await Doctor.findAvailable(startDate, endDate);

    res.json({
      success: true,
      data: doctors,
      message: `Found ${doctors.length} available doctors`,
    });
  } catch (error) {
    console.error("Error fetching available doctors:", error);
    res.status(500).json({
      success: false,
      error: "Failed to fetch available doctors",
      message: error.message,
    });
  }
};

// Get doctor's time slots
const getDoctorTimeSlots = async (req, res) => {
  try {
    const { id } = req.params;
    const { date } = req.query;

    const timeSlots = await TimeSlot.findAll(id, date);

    res.json({
      success: true,
      data: timeSlots,
      message: `Found ${timeSlots.length} time slots`,
    });
  } catch (error) {
    console.error("Error fetching doctor time slots:", error);
    res.status(500).json({
      success: false,
      error: "Failed to fetch time slots",
      message: error.message,
    });
  }
};

// Create time slots for a doctor
const createDoctorTimeSlots = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        error: "Validation failed",
        details: errors.array(),
      });
    }

    const { id } = req.params;
    const { slots } = req.body;

    if (!Array.isArray(slots) || slots.length === 0) {
      return res.status(400).json({
        success: false,
        error: "Invalid slots data",
        message: "Slots must be a non-empty array",
      });
    }

    const createdSlots = await TimeSlot.createMultiple(id, slots);

    res.status(201).json({
      success: true,
      data: createdSlots,
      message: `Created ${createdSlots.length} time slots successfully`,
    });
  } catch (error) {
    console.error("Error creating time slots:", error);

    if (error.code === "23505") {
      return res.status(409).json({
        success: false,
        error: "Time slot conflict",
        message: "One or more time slots already exist for this doctor",
      });
    }

    res.status(500).json({
      success: false,
      error: "Failed to create time slots",
      message: error.message,
    });
  }
};

module.exports = {
  getAllDoctors,
  getDoctorById,
  createDoctor,
  updateDoctor,
  deleteDoctor,
  getAvailableDoctors,
  getDoctorTimeSlots,
  createDoctorTimeSlots,
};
