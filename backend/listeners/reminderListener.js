const appointmentEvents = require("../events/appointmentEvents");

const now = () => new Date().toISOString();

// handles the booking event in the background (after the 201 is sent)
appointmentEvents.on("appointment-booked", (data) => {
  try {
    console.log(`[REMINDER] start ${now()} - ${data.appointmentNo}`);
    // pretend sending an SMS takes 2 seconds
    setTimeout(() => {
      try {
        console.log(
          `[REMINDER] done ${now()} - SMS sent: ${data.appointmentNo} with ${data.doctorName} on ${data.date} at ${data.timeSlot}`
        );
      } catch (err) {
        console.error("[REMINDER] failed:", err.message);
      }
    }, 2000);
  } catch (err) {
    console.error("[REMINDER] failed:", err.message); // never crash the server
  }
});

appointmentEvents.on("error", (err) => console.error("[EVENT ERROR]", err.message));

console.log("Reminder listener registered");
