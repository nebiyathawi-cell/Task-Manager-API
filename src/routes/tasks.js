import { Router } from "express";
import crypto from "node:crypto";
import AppError from "../errors.js";
import validate from "../middleware/validate.js";
import checkTask from "../validators/task.js";
import { addOverdue } from "../lib/tasks.js";
import { tasks, projects } from "../db.js";
import requireKey from "../middleware/requireKey.js";
const router = Router();


router.get("/", (req, res) => {
  const { status, priority, tag, overdue, q } = req.query;

  let result = [...tasks];

  if (status) {
    result = result.filter((task) => task.status === status);
  }

  if (priority) {
    result = result.filter((task) => task.priority === priority);
  }

  if (tag) {
    result = result.filter((task) => task.tags.includes(tag));
  }

  if (overdue === "true") {
    result = result.filter((task) => addOverdue(task).overdue);
  }

  if (q) {
    result = result.filter((task) =>
      task.title.toLowerCase().includes(q.toLowerCase())
    );
  }
  const { sort } = req.query;

if (sort === "newest") {
  result.sort(
    (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
  );
}

if (sort === "oldest") {
  result.sort(
    (a, b) => new Date(a.createdAt) - new Date(b.createdAt)
  );
}
const page = Math.max(1, Number(req.query.page) || 1);
const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 10));

const totalTasks = result.length;
const totalPages = Math.ceil(totalTasks / limit);

const startIndex = (page - 1) * limit;

result = result.slice(startIndex, startIndex + limit);

result = result.slice(startIndex, startIndex + limit);

  

res.json({
  data: result.map(addOverdue),
  pagination: {
    totalTasks,
    totalPages,
    currentPage: page,
    limit,
  },
});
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
router.delete("/:taskId", requireKey, (req, res, next) => {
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