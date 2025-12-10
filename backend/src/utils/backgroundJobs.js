const Appointment = require("../models/Appointment");

// Background job to expire pending appointments
const expirePendingAppointments = async () => {
  try {
    console.log("🔄 Running background job: Expire pending appointments");

    const expiredAppointments = await Appointment.expirePendingAppointments();

    if (expiredAppointments.length > 0) {
      console.log(
        `⏰ Expired ${expiredAppointments.length} pending appointments:`
      );
      expiredAppointments.forEach((appointment) => {
        console.log(
          `   - Appointment ID: ${appointment.id}, Patient: ${appointment.patient_name} (${appointment.patient_email})`
        );
      });
    } else {
      console.log("✅ No pending appointments to expire");
    }

    return expiredAppointments;
  } catch (error) {
    console.error(
      "❌ Error in background job - expire pending appointments:",
      error
    );
    throw error;
  }
};

// Start background job scheduler
const startBackgroundJobs = () => {
  console.log("🚀 Starting background job scheduler...");

  // Run every 30 seconds to check for expired appointments
  const expireJobInterval = setInterval(async () => {
    try {
      await expirePendingAppointments();
    } catch (error) {
      console.error("Background job error:", error);
    }
  }, 30000); // 30 seconds

  // Cleanup function
  const cleanup = () => {
    console.log("🛑 Stopping background jobs...");
    clearInterval(expireJobInterval);
  };

  // Handle process termination
  process.on("SIGINT", cleanup);
  process.on("SIGTERM", cleanup);

  return {
    cleanup,
    expirePendingAppointments,
  };
};

module.exports = {
  startBackgroundJobs,
  expirePendingAppointments,
};
