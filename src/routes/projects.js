
import { Router } from "express";
import crypto from "node:crypto";
import AppError from "../errors.js";
const projects = [];

const router = Router();
router.get("/", (req, res) => {
  res.json(projects);
});

router.get("/:projectId", (req, res, next) => {
  const { projectId } = req.params;

  const project = projects.find(
    (project) => project.id === projectId
  );

  if (!project) {
    return next(new AppError("Project not found", 404));
  }

  res.json(project);
});


router.patch("/:projectId", (req, res, next) => {
  const { projectId } = req.params;

  const project = projects.find(
    (project) => project.id === projectId
  );

  if (!project) {
    return next(new AppError("Project not found", 404));
  }

  const { name, description } = req.body;

  if (name !== undefined) {
    project.name = name;
  }

  if (description !== undefined) {
    project.description = description;
  }

  project.updatedAt = new Date().toISOString();

  res.json(project);
});


router.delete("/:projectId", (req, res, next) => {
  const { projectId } = req.params;

  const projectIndex = projects.findIndex(
    (project) => project.id === projectId
  );

  if (projectIndex === -1) {
    return next(new AppError("Project not found", 404));
  }

  projects.splice(projectIndex, 1);

  res.status(204).send();
});

router.post("/", (req, res) => {
  const { name, description } = req.body;

  const newProject = {
    id: crypto.randomUUID(),
    name,
    description,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  projects.push(newProject);

  res.status(201).json(newProject);
});


export default router;
