const ApiError = require('../utils/ApiError');

/**
 * Restricts a route to one or more roles. Must run after `authenticate`.
 * Usage: router.get('/admin/x', authenticate, authorizeRoles('admin'), handler)
 */
function authorizeRoles(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) {
      return next(ApiError.unauthorized('Authentication required.'));
    }
    if (!allowedRoles.includes(req.user.role)) {
      return next(
        ApiError.forbidden(
          `Role '${req.user.role}' is not permitted to access this resource.`
        )
      );
    }
    next();
  };
}

module.exports = { authorizeRoles };
