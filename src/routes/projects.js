
import { Router } from "express";
import crypto from "node:crypto";
const projects = [];

const router = Router();
router.get("/", (req, res) => {
  res.json(projects);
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
