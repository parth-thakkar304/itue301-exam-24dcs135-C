const EventEmitter = require('events');

class AppointmentEvents extends EventEmitter {}

// Export a single shared EventEmitter instance across the application
module.exports = new AppointmentEvents();
