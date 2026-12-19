
function checkProject(body, { partial = false } = {}) {
  const errors = [];

  if (!partial && body.name === undefined) {
    errors.push({
      field: "name",
      message: "name is required",
    });
  }

  if (body.name !== undefined) {
    if (
      typeof body.name !== "string" ||
      body.name.trim().length < 2 ||
      body.name.trim().length > 50
    ) {
      errors.push({
        field: "name",
        message: "name must be 2 to 50 characters",
      });
    }
  }

  return errors;
}

export default checkProject;
