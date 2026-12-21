import { Router } from "express";
import { projects, tasks } from "../db.js";
import { isOverdue } from "../lib/tasks.js";

const router = Router();

router.get("/", (req, res) => {
  const byStatus = {
    open: tasks.filter((task) => task.status === "open").length,
    in_progress: tasks.filter((task) => task.status === "in_progress").length,
    done: tasks.filter((task) => task.status === "done").length,
  };

  const byPriority = {
    low: tasks.filter((task) => task.priority === "low").length,
    medium: tasks.filter((task) => task.priority === "medium").length,
    high: tasks.filter((task) => task.priority === "high").length,
  };

  const overdue = tasks.filter(isOverdue).length;

  const completionRate =
    tasks.length === 0
      ? 0
      : Number((byStatus.done / tasks.length).toFixed(2));

  res.json({
    projects: projects.length,
    tasks: tasks.length,
    byStatus,
    byPriority,
    overdue,
    completionRate,
  });
});

export default router;