import { Router } from "express";
import crypto from "node:crypto";
import AppError from "../errors.js";
import validate from "../middleware/validate.js";
import checkTask from "../validators/task.js";
import { addOverdue, listTasks } from "../lib/tasks.js";
import { tasks, projects, save } from "../db.js";
import requireKey from "../middleware/requireKey.js";
const router = Router();

router.get("/", (req, res) => {
  res.json(listTasks(tasks, req.query));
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
  async (req, res, next) => {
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

    if (status !== undefined && status !== task.status) {
      const allowedTransitions = {
        open: ["in_progress"],
        in_progress: ["done", "open"],
        done: ["open"],
      };

      if (!allowedTransitions[task.status].includes(status)) {
        return next(
          new AppError(
            `Cannot move task from ${task.status} to ${status}`,
            409,
          ),
        );
      }

      task.completedAt = status === "done" ? new Date().toISOString() : null;

      task.status = status;
    }
    task.updatedAt = new Date().toISOString();
    await save();
    res.json(addOverdue(task));
  },
);
router.delete("/:taskId", requireKey, async (req, res, next) => {
  const { taskId } = req.params;

  const taskIndex = tasks.findIndex((task) => task.id === taskId);

  if (taskIndex === -1) {
    return next(new AppError("Task not found", 404));
  }

  tasks.splice(taskIndex, 1);

  await save();
  res.status(204).send();
});
router.post("/", validate(checkTask), async (req, res, next) => {
  const { projectId, title, priority, dueDate, tags } = req.body;
  const project = projects.find((project) => project.id === projectId);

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
  await save();
  res.location(`/tasks/${newTask.id}`);
  res.status(201).json(addOverdue(newTask));
});

export default router;
