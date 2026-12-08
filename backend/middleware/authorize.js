/**
 * Restricts route access to users whose role is included in the allowed roles.
 */
const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: insufficient permissions',
      });
    }
    return next();
  };
};

module.exports = authorize;
