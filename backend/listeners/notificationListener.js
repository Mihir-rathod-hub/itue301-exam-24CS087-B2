const parcelEvents = require('../events/parcelEvents');

/**
 * Registers notification listeners for parcel booking events.
 */
parcelEvents.on('parcel-booked', async ({ trackingId, destinationCity, email }) => {
  try {
    console.log(
      `[NOTIFY] start ${new Date().toISOString()} | trackingId=${trackingId} | destination=${destinationCity} | recipient=${email}`
    );

    // Simulate async SMS/email dispatch without blocking the HTTP response
    await new Promise((resolve) => setTimeout(resolve, 2000));

    console.log(
      `[NOTIFY] done ${new Date().toISOString()} | trackingId=${trackingId} | recipient=${email}`
    );
  } catch (err) {
    console.error(`[NOTIFY] error ${new Date().toISOString()}:`, err.message);
  }
});
