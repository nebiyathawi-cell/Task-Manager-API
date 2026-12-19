import express from "express";
import requestId from "./middleware/requestId.js";
import logger from "./middleware/logger.js";
import AppError from "./errors.js";
import errorHandler from "./middleware/errorHandler.js";
import projectsRouter from "./routes/projects.js";
const app = express();
app.use(requestId);
app.use(logger);
app.use(express.json());
app.use("/projects", projectsRouter)

app.get("/health", (req, res) => {
  res.json({
    status: "ok",
    uptime: Math.round(process.uptime()),
  });
});
app.get("/test-error", (req, res, next) => {
  next(new AppError("This is a test error", 404));
});
app.use(errorHandler);

export default app;
