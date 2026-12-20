import { Router } from "express";
import AppError from "../errors.js";
import { projects, tasks } from "../db.js";
import { addOverdue } from "../lib/tasks.js";
import crypto from "node:crypto";
import validate from "../middleware/validate.js";
import checkTask from "../validators/task.js";

const router = Router({ mergeParams: true });

router.get("/", (req, res, next) => {
  const { projectId } = req.params;

  const project = projects.find(
    (project) => project.id === projectId
  );

  if (!project) {
    return next(new AppError("Project not found", 404));
  }

  const projectTasks = tasks
    .filter((task) => task.projectId === projectId)
    .map(addOverdue);

  res.json(projectTasks);
});
router.post(
  "/",
  validate((body) =>
    checkTask(body, { requireProjectId: false })
  ),
  (req, res, next) => {
  const { projectId } = req.params;

  const project = projects.find(
    (project) => project.id === projectId
  );

  if (!project) {
    return next(new AppError("Project not found", 404));
  }

  const { title, priority, dueDate, tags } = req.body;

  const now = new Date().toISOString();

  const newTask = {
    id: crypto.randomUUID(),
    projectId,
    title: title.trim(),
    status: "open",
    priority: priority ?? "medium",
    dueDate: dueDate ?? null,
    tags: (tags ?? []).map((tag) => tag.trim()),
    createdAt: now,
    updatedAt: now,
    completedAt: null,
  };

  tasks.push(newTask);

  res.status(201).json(addOverdue(newTask));
});
export default router;