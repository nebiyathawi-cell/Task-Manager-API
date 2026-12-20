import { Router } from "express";
import crypto from "node:crypto";
import AppError from "../errors.js";
import validate from "../middleware/validate.js";
import checkTask from "../validators/task.js";
import { addOverdue } from "../lib/tasks.js";
import { tasks, projects } from "../db.js";
const router = Router();


router.get("/", (req, res) => {
  const result = tasks.map(addOverdue);

  res.json(result);
});
router.get("/:taskId", (req, res, next) => {
  const { taskId } = req.params;

  const task = tasks.find((task) => task.id === taskId);

  if (!task) {
    return next(new AppError("Task not found", 404));
  }

  res.json(addOverdue(task));
});
router.patch(
  "/:taskId",
  validate((body) => checkTask(body, { partial: true })),
  (req, res, next) => {
    const { taskId } = req.params;

    const task = tasks.find((task) => task.id === taskId);

    if (!task) {
      return next(new AppError("Task not found", 404));
    }

    const { title, priority, dueDate, tags, status } = req.body;

    if (title !== undefined) task.title = title.trim();
    if (priority !== undefined) task.priority = priority;
    if (dueDate !== undefined) task.dueDate = dueDate;
    if (tags !== undefined) {
      task.tags = tags.map((tag) => tag.trim());
    }

  if (status !== undefined) {
  if (status !== task.status) {
    task.completedAt =
      status === "done" ? new Date().toISOString() : null;
  }

  task.status = status;
}
    task.updatedAt = new Date().toISOString();

    res.json(addOverdue(task));
  }
);
router.delete("/:taskId", (req, res, next) => {
  const { taskId } = req.params;

  const taskIndex = tasks.findIndex(
    (task) => task.id === taskId
  );

  if (taskIndex === -1) {
    return next(new AppError("Task not found", 404));
  }

  tasks.splice(taskIndex, 1);
  


  res.status(204).send();
});
router.post("/", validate(checkTask), (req, res, next) => {
  const { projectId, title, priority, dueDate, tags } = req.body;
const project = projects.find(
  (project) => project.id === projectId
);

if (!project) {
  return next(new AppError("Project not found", 404));
}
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