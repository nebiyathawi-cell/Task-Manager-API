import fs from "node:fs/promises";
import path from "node:path";

const dataFile = path.resolve(
  process.cwd(),
  process.env.DATA_FILE || "data/db.json",
);

export const db = {
  projects: [],
  tasks: [],
};
export let projects = db.projects;
export let tasks = db.tasks;

export async function load() {
  try {
    const content = await fs.readFile(dataFile, "utf8");

    const savedData = JSON.parse(content);
    if (!Array.isArray(savedData.projects) || !Array.isArray(savedData.tasks)) {
      throw new Error("Invalid database file structure");
    }

    Object.assign(db, savedData);
    projects = db.projects;
    tasks = db.tasks;
  } catch (error) {
    if (error.code === "ENOENT") {
      return;
    }

    throw error;
  }
}

export async function save() {
  await fs.mkdir(path.dirname(dataFile), {
    recursive: true,
  });

  const content = JSON.stringify(db, null, 2);

  const tempFile = `${dataFile}.tmp`;

  await fs.writeFile(tempFile, content, "utf8");

  await fs.rename(tempFile, dataFile);
}
