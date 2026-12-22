function checkTask(body, { partial = false, requireProjectId = true } = {}) {
  const errors = [];
  if (!partial && requireProjectId && body.projectId === undefined) {
    errors.push({
      field: "projectId",
      message: "projectId is required",
    });
  }

  if (
    body.projectId !== undefined &&
    (typeof body.projectId !== "string" || body.projectId.trim() === "")
  ) {
    errors.push({
      field: "projectId",
      message: "projectId must be a non-empty string",
    });
  }

  // 1. Title
  if (!partial && body.title === undefined) {
    errors.push({
      field: "title",
      message: "title is required",
    });
  }

  if (body.title !== undefined) {
    if (
      typeof body.title !== "string" ||
      body.title.trim().length < 3 ||
      body.title.trim().length > 100
    ) {
      errors.push({
        field: "title",
        message: "title must be 3 to 100 characters",
      });
    }
  }

  // 2. Priority
  if (
    body.priority !== undefined &&
    !["low", "medium", "high"].includes(body.priority)
  ) {
    errors.push({
      field: "priority",
      message: "priority must be low, medium, or high",
    });
  }

  // 3. Due date
  if (body.dueDate !== undefined && body.dueDate !== null) {
    const date = new Date(`${body.dueDate}T00:00:00Z`);

    if (
      typeof body.dueDate !== "string" ||
      !/^\d{4}-\d{2}-\d{2}$/.test(body.dueDate) ||
      Number.isNaN(date.getTime()) ||
      date.toISOString().slice(0, 10) !== body.dueDate
    ) {
      errors.push({
        field: "dueDate",
        message: "dueDate must be a real date in YYYY-MM-DD format or null",
      });
    }
  }

  // 4. Tags
  if (body.tags !== undefined) {
    if (
      !Array.isArray(body.tags) ||
      body.tags.length > 5 ||
      body.tags.some(
        (tag) =>
          typeof tag !== "string" ||
          tag.trim().length < 1 ||
          tag.trim().length > 20,
      )
    ) {
      errors.push({
        field: "tags",
        message:
          "tags must be an array of up to 5 strings, each 1 to 20 characters",
      });
    }
  }

  // 5. Status (PATCH only)
  if (body.status !== undefined) {
    if (!partial || !["open", "in_progress", "done"].includes(body.status)) {
      errors.push({
        field: "status",
        message: "status must be open, in_progress, or done",
      });
    }
  }

  // 6. Empty PATCH
  if (partial && Object.keys(body).length === 0) {
    errors.push({
      field: "body",
      message: "send at least one field to change",
    });
  }

  return errors;
}

export default checkTask;
