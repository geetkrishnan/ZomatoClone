const { ZodError } = require('zod');
const ApiError = require('../utils/ApiError');

/**
 * Builds an Express middleware that validates req.body / req.query / req.params
 * against the given Zod schemas. Pass only the keys you need to validate.
 *
 * Usage:
 *   validate({ body: registerSchema })
 *   validate({ body: updateSchema, params: idParamSchema })
 */
function validate(schemas) {
  return (req, res, next) => {
    try {
      if (schemas.body) {
        req.body = schemas.body.parse(req.body);
      }
      if (schemas.query) {
        req.query = schemas.query.parse(req.query);
      }
      if (schemas.params) {
        req.params = schemas.params.parse(req.params);
      }
      next();
    } catch (err) {
      if (err instanceof ZodError) {
        const messages = err.errors.map((e) => `${e.path.join('.')}: ${e.message}`);
        return next(ApiError.badRequest('Validation failed', messages));
      }
      next(err);
    }
  };
}

module.exports = validate;
