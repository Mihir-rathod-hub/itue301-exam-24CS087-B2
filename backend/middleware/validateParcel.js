/**
 * Validates parcel booking payload before any database operation.
 */
const validateParcel = (req, res, next) => {
  const { destinationCity, weightKg, serviceType } = req.body;

  if (typeof destinationCity !== 'string' || destinationCity.trim().length === 0) {
    return res.status(400).json({
      success: false,
      message: 'destinationCity must be a non-empty string',
    });
  }

  if (typeof weightKg !== 'number' || Number.isNaN(weightKg) || weightKg < 0.1 || weightKg > 30) {
    return res.status(400).json({
      success: false,
      message: 'weightKg must be a number between 0.1 and 30',
    });
  }

  if (serviceType !== undefined && !['standard', 'express'].includes(serviceType)) {
    return res.status(400).json({
      success: false,
      message: "serviceType must be either 'standard' or 'express'",
    });
  }

  return next();
};

module.exports = validateParcel;
