
import { Router } from "express";
import crypto from "node:crypto";
import AppError from "../errors.js";
import validate from "../middleware/validate.js";
import checkTask from "../validators/task.js";
import { addOverdue, listTasks } from "../lib/tasks.js";
import { tasks, projects, save } from "../db.js";
import requireKey from "../middleware/requireKey.js";

const router = Router();

// Find the task once for every route using :taskId
router.param("taskId", (req, res, next, taskId) => {
  const task = tasks.find((item) => item.id === taskId);

  if (!task) {
    return next(new AppError("Task not found", 404));
  }

  req.task = task;
  next();
});

// GET all tasks
router.get("/", (req, res) => {
  res.json(listTasks(tasks, req.query));
});

// GET one task
router.get("/:taskId", (req, res) => {
  res.json(addOverdue(req.task));
});

// PATCH task
router.patch(
  "/:taskId",
  validate((body) => checkTask(body, { partial: true })),
  async (req, res, next) => {
    const task = req.task;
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

      task.completedAt =
        status === "done" ? new Date().toISOString() : null;

      task.status = status;
    }

    task.updatedAt = new Date().toISOString();

    await save();
    res.json(addOverdue(task));
  },
);

// DELETE task
router.delete("/:taskId", requireKey, async (req, res) => {
  const task = req.task;

  tasks.splice(tasks.indexOf(task), 1);

  await save();
  res.status(204).send();
});

// POST task
router.post("/", validate(checkTask), async (req, res, next) => {
  const { projectId, title, priority, dueDate, tags } = req.body;

  const project = projects.find((item) => item.id === projectId);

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
    tags: [...new Set((tags ?? []).map((tag) => tag.trim().toLowerCase()))],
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
