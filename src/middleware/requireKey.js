import AppError from "../errors.js";

function requireKey(req, res, next) {
  const apiKey = req.headers["x-api-key"];

  if (apiKey !== process.env.API_KEY) {
    return next(new AppError("Unauthorized", 401));
  }

  next();
}

export default requireKey;
