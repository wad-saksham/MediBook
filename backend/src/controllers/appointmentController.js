const { validationResult } = require("express-validator");
const Appointment = require("../models/Appointment");
const TimeSlot = require("../models/TimeSlot");

// Get all appointments with filters
const getAllAppointments = async (req, res) => {
  try {
    const { status, doctorId, patientEmail, date } = req.query;

    const filters = {};
    if (status) filters.status = status;
    if (doctorId) filters.doctorId = doctorId;
    if (patientEmail) filters.patientEmail = patientEmail;
    if (date) filters.date = date;

    const appointments = await Appointment.findAll(filters);

    res.json({
      success: true,
      data: appointments,
      message: `Found ${appointments.length} appointments`,
    });
  } catch (error) {
    console.error("Error fetching appointments:", error);
    res.status(500).json({
      success: false,
      error: "Failed to fetch appointments",
      message: error.message,
    });
  }
};

// Get appointment by ID
const getAppointmentById = async (req, res) => {
  try {
    const { id } = req.params;
    const appointment = await Appointment.findById(id);

    if (!appointment) {
      return res.status(404).json({
        success: false,
        error: "Appointment not found",
        message: `No appointment found with ID ${id}`,
      });
    }

    res.json({
      success: true,
      data: appointment,
      message: "Appointment retrieved successfully",
    });
  } catch (error) {
    console.error("Error fetching appointment:", error);
    res.status(500).json({
      success: false,
      error: "Failed to fetch appointment",
      message: error.message,
    });
  }
};

// Create new appointment (book appointment)
const createAppointment = async (req, res) => {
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

    const appointmentData = req.body;

    // Verify time slot exists and is available
    const timeSlot = await TimeSlot.checkAvailability(
      appointmentData.time_slot_id
    );
    if (!timeSlot) {
      return res.status(400).json({
        success: false,
        error: "Time slot not available",
        message: "The selected time slot is not available for booking",
      });
    }

    const appointment = await Appointment.create(appointmentData);

    res.status(201).json({
      success: true,
      data: appointment,
      message: "Appointment booked successfully",
    });
  } catch (error) {
    console.error("Error creating appointment:", error);

    // Handle specific booking errors
    if (error.message.includes("No available spots")) {
      return res.status(409).json({
        success: false,
        error: "Booking conflict",
        message:
          "No available spots for this time slot due to concurrent bookings",
      });
    }

    if (error.message.includes("already has an appointment")) {
      return res.status(409).json({
        success: false,
        error: "Duplicate booking",
        message: "Patient already has an appointment for this time slot",
      });
    }

    res.status(500).json({
      success: false,
      error: "Failed to book appointment",
      message: error.message,
    });
  }
};

// Update appointment status
const updateAppointmentStatus = async (req, res) => {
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
    const { status, notes } = req.body;

    const appointment = await Appointment.updateStatus(id, status, notes);

    if (!appointment) {
      return res.status(404).json({
        success: false,
        error: "Appointment not found",
        message: `No appointment found with ID ${id}`,
      });
    }

    res.json({
      success: true,
      data: appointment,
      message: `Appointment status updated to ${status}`,
    });
  } catch (error) {
    console.error("Error updating appointment status:", error);

    if (error.message.includes("Invalid appointment status")) {
      return res.status(400).json({
        success: false,
        error: "Invalid status",
        message: "Invalid appointment status provided",
      });
    }

    res.status(500).json({
      success: false,
      error: "Failed to update appointment status",
      message: error.message,
    });
  }
};

// Cancel appointment
const cancelAppointment = async (req, res) => {
  try {
    const { id } = req.params;
    const { reason } = req.body;

    const appointment = await Appointment.cancel(id, reason);

    if (!appointment) {
      return res.status(404).json({
        success: false,
        error: "Appointment not found or cannot be cancelled",
        message: "Appointment not found or is not in a cancellable state",
      });
    }

    res.json({
      success: true,
      data: appointment,
      message: "Appointment cancelled successfully",
    });
  } catch (error) {
    console.error("Error cancelling appointment:", error);
    res.status(500).json({
      success: false,
      error: "Failed to cancel appointment",
      message: error.message,
    });
  }
};

// Get appointments for a patient
const getPatientAppointments = async (req, res) => {
  try {
    const { email } = req.params;

    if (!email) {
      return res.status(400).json({
        success: false,
        error: "Missing email parameter",
        message: "Patient email is required",
      });
    }

    const appointments = await Appointment.findByPatientEmail(email);

    res.json({
      success: true,
      data: appointments,
      message: `Found ${appointments.length} appointments for patient`,
    });
  } catch (error) {
    console.error("Error fetching patient appointments:", error);
    res.status(500).json({
      success: false,
      error: "Failed to fetch patient appointments",
      message: error.message,
    });
  }
};

// Get upcoming appointments
const getUpcomingAppointments = async (req, res) => {
  try {
    const { limit = 10 } = req.query;
    const appointments = await Appointment.findUpcoming(parseInt(limit));

    res.json({
      success: true,
      data: appointments,
      message: `Found ${appointments.length} upcoming appointments`,
    });
  } catch (error) {
    console.error("Error fetching upcoming appointments:", error);
    res.status(500).json({
      success: false,
      error: "Failed to fetch upcoming appointments",
      message: error.message,
    });
  }
};

// Get appointment statistics
const getAppointmentStats = async (req, res) => {
  try {
    const { doctorId } = req.query;
    const stats = await Appointment.getStats(doctorId);

    res.json({
      success: true,
      data: stats,
      message: "Appointment statistics retrieved successfully",
    });
  } catch (error) {
    console.error("Error fetching appointment stats:", error);
    res.status(500).json({
      success: false,
      error: "Failed to fetch appointment statistics",
      message: error.message,
    });
  }
};

// Expire pending appointments (background job endpoint)
const expirePendingAppointments = async (req, res) => {
  try {
    const expiredAppointments = await Appointment.expirePendingAppointments();

    res.json({
      success: true,
      data: expiredAppointments,
      message: `Expired ${expiredAppointments.length} pending appointments`,
    });
  } catch (error) {
    console.error("Error expiring appointments:", error);
    res.status(500).json({
      success: false,
      error: "Failed to expire appointments",
      message: error.message,
    });
  }
};

// Delete appointment (admin only)
const deleteAppointment = async (req, res) => {
  try {
    const { id } = req.params;
    const appointment = await Appointment.delete(id);

    if (!appointment) {
      return res.status(404).json({
        success: false,
        error: "Appointment not found",
        message: `No appointment found with ID ${id}`,
      });
    }

    res.json({
      success: true,
      data: appointment,
      message: "Appointment deleted successfully",
    });
  } catch (error) {
    console.error("Error deleting appointment:", error);
    res.status(500).json({
      success: false,
      error: "Failed to delete appointment",
      message: error.message,
    });
  }
};

module.exports = {
  getAllAppointments,
  getAppointmentById,
  createAppointment,
  updateAppointmentStatus,
  cancelAppointment,
  getPatientAppointments,
  getUpcomingAppointments,
  getAppointmentStats,
  expirePendingAppointments,
  deleteAppointment,
};
