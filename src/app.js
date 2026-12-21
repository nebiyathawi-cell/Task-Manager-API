import express from "express";
import requestId from "./middleware/requestId.js";
import logger from "./middleware/logger.js";
import AppError from "./errors.js";
import errorHandler from "./middleware/errorHandler.js";
import projectsRouter from "./routes/projects.js";
import projectTasksRouter from "./routes/projectTasks.js";
import tasksRouter from "./routes/tasks.js";
import statsRouter from "./routes/stats.js";
const app = express();
app.use(requestId);
app.use(logger);
app.use(express.json());
app.use("/projects", projectsRouter)
app.use("/projects/:projectId/tasks", projectTasksRouter);
app.use("/tasks", tasksRouter);
app.use("/stats", statsRouter);
app.get("/health", (req, res) => {
  res.json({
    status: "ok",
    uptime: Math.round(process.uptime()),
  });
});

app.use(errorHandler);

export default app;
