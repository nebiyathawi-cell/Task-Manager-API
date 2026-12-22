import { Router } from "express";
import crypto from "node:crypto";
import AppError from "../errors.js";
import validate from "../middleware/validate.js";
import checkProject from "../validators/project.js";
import { projects, tasks, save } from "../db.js";
import requireKey from "../middleware/requireKey.js";

const router = Router();
router.get("/", (req, res) => {
  const projectsWithCounts = projects.map((project) => {
    const projectTasks = tasks.filter((task) => task.projectId === project.id);

    return {
      ...project,
      taskCounts: {
        total: projectTasks.length,
        open: projectTasks.filter((task) => task.status === "open").length,
        in_progress: projectTasks.filter(
          (task) => task.status === "in_progress",
        ).length,
        done: projectTasks.filter((task) => task.status === "done").length,
      },
    };
  });

  res.json(projectsWithCounts);
});

router.get("/:projectId", (req, res, next) => {
  const { projectId } = req.params;

  const project = projects.find((project) => project.id === projectId);

  if (!project) {
    return next(new AppError("Project not found", 404));
  }

  const projectTasks = tasks.filter((task) => task.projectId === projectId);

  res.json({
    ...project,
    taskCounts: {
      total: projectTasks.length,
      open: projectTasks.filter((task) => task.status === "open").length,
      in_progress: projectTasks.filter((task) => task.status === "in_progress")
        .length,
      done: projectTasks.filter((task) => task.status === "done").length,
    },
  });
});

router.patch(
  "/:projectId",
  validate((body) => checkProject(body, { partial: true })),
  async (req, res, next) => {
    const { projectId } = req.params;

    const project = projects.find((project) => project.id === projectId);

    if (!project) {
      return next(new AppError("Project not found", 404));
    }

    const { name, description } = req.body;
    if (name === undefined && description === undefined) {
      return next(new AppError("Send at least one field to change", 400));
    }

    if (name !== undefined) {
      const normalizedName = name.trim();

      const existingProject = projects.find(
        (item) =>
          item.id !== projectId &&
          item.name.toLowerCase() === normalizedName.toLowerCase(),
      );

      if (existingProject) {
        return next(
          new AppError("A project with this name already exists", 409),
        );
      }

      project.name = normalizedName;
    }
    if (description !== undefined) {
      project.description = description;
    }

    project.updatedAt = new Date().toISOString();
    await save();
    res.json(project);
  },
);

router.delete("/:projectId", requireKey, async (req, res, next) => {
  const { projectId } = req.params;

  const projectIndex = projects.findIndex(
    (project) => project.id === projectId,
  );

  if (projectIndex === -1) {
    return next(new AppError("Project not found", 404));
  }

  const projectTasks = tasks.filter((task) => task.projectId === projectId);

  if (projectTasks.length > 0 && req.query.force !== "true") {
    return next(
      new AppError(
        `Project still has ${projectTasks.length} tasks. Add ?force=true to delete them too`,
        409,
      ),
    );
  }

  // Delete tasks belonging to this project
  for (let i = tasks.length - 1; i >= 0; i--) {
    if (tasks[i].projectId === projectId) {
      tasks.splice(i, 1);
    }
  }

  // Delete the project
  projects.splice(projectIndex, 1);
  await save();
  res.status(204).send();
});

router.post("/", validate(checkProject), async (req, res, next) => {
  const { name, description } = req.body;
  const normalizedName = name.trim();

  const existingProject = projects.find(
    (project) => project.name.toLowerCase() === normalizedName.toLowerCase(),
  );

  if (existingProject) {
    return next(new AppError("A project with this name already exists", 409));
  }

  const newProject = {
    id: crypto.randomUUID(),
    name: normalizedName,
    description,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  projects.push(newProject);
  await save();

  res.location(`/projects/${newProject.id}`);
  res.status(201).json(newProject);
});

export default router;
