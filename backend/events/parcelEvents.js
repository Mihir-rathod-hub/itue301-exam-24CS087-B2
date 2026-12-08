const EventEmitter = require('events');

/**
 * Shared event emitter for parcel lifecycle events.
 */
class ParcelEvents extends EventEmitter {}

module.exports = new ParcelEvents();
