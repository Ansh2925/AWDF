const EventEmitter = require('events');

class AppointmentEmitter extends EventEmitter {}

// Export a single shared instance across the application
module.exports = new AppointmentEmitter();
