const appointmentEvents = require('../events/appointmentEvents');

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

appointmentEvents.on('appointment-booked', async (payload) => {
  const startTime = new Date().toISOString();
  console.log(
    `[REMINDER] start | ${startTime} | Appointment ${payload.appointmentNo} with ${payload.doctorName} on ${payload.date} at ${payload.timeSlot}`
  );

  try {
    // Simulate a 2-second SMS reminder service call without blocking the HTTP response
    await delay(2000);

    const endTime = new Date().toISOString();
    console.log(
      `[REMINDER] done  | ${endTime} | SMS reminder sent for ${payload.appointmentNo}`
    );
  } catch (err) {
    console.error('[REMINDER] error | Failed to send reminder:', err.message);
  }
});
