import AppError from "../errors.js";

function validate(check) {
  return (req, res, next) => {
    req.body = req.body ?? {};

    const errors = check(req.body);

    if (errors.length > 0) {
      const error = new AppError("Validation failed", 400);

      error.details = errors;

      return next(error);
    }

    next();
  };
}

export default validate;
