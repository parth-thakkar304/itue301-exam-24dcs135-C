const appointmentEvents = require('../events/appointmentEvents');

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

appointmentEvents.on('appointment-booked', async (payload) => {
  try {
    const { appointmentNo, doctorName, date, timeSlot } = payload || {};
    console.log(
      `[REMINDER] start | ${new Date().toISOString()} | Sending SMS for ${appointmentNo} (${doctorName}, ${date} at ${timeSlot})`
    );

    // Simulate 2-second async SMS delivery without blocking the HTTP response
    await delay(2000);

    console.log(
      `[REMINDER] done  | ${new Date().toISOString()} | SMS reminder delivered for ${appointmentNo}`
    );
  } catch (err) {
    console.error('[REMINDER] error | Failed to process reminder:', err.message);
  }
});
