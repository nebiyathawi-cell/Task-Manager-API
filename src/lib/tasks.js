import AppError from "../errors.js";
function isOverdue(task) {
  if (!task.dueDate || task.status === "done") {
    return false;
  }

  const today = new Date().toISOString().slice(0, 10);

  return task.dueDate < today;
}

function addOverdue(task) {
  return {
    ...task,
    overdue: isOverdue(task),
  };
}
function listTasks(tasks, query) {
  let result = [...tasks];

  const { status, priority, tag, overdue, q } = query;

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
    result = result.filter(isOverdue);
  }

  if (q) {
    result = result.filter((task) =>
      task.title.toLowerCase().includes(q.toLowerCase()),
    );
  }
  const { sort } = query;

  const allowedSorts = [
    "createdAt",
    "-createdAt",
    "dueDate",
    "-dueDate",
    "priority",
    "-priority",
  ];

  if (sort && !allowedSorts.includes(sort)) {
    throw new AppError("Invalid sort option", 400);
  }

  if (sort) {
    const descending = sort.startsWith("-");
    const field = descending ? sort.slice(1) : sort;

    const priorityOrder = {
      low: 1,
      medium: 2,
      high: 3,
    };

    result.sort((a, b) => {
      let comparison = 0;

      if (field === "priority") {
        comparison = priorityOrder[a.priority] - priorityOrder[b.priority];
      } else if (field === "dueDate") {
        if (!a.dueDate) return 1;
        if (!b.dueDate) return -1;
        comparison = a.dueDate.localeCompare(b.dueDate);
      } else {
        comparison = a.createdAt.localeCompare(b.createdAt);
      }

      if (comparison === 0) {
        return a.id.localeCompare(b.id);
      }

      return descending ? -comparison : comparison;
    });
  }
  const page = Number(query.page) || 1;
  const limit = Number(query.limit) || 10;

  if (!Number.isInteger(page) || page < 1) {
    throw new AppError("Page must be a whole number greater than 0", 400);
  }

  if (!Number.isInteger(limit) || limit < 1 || limit > 50) {
    throw new AppError("Limit must be between 1 and 50", 400);
  }

  const total = result.length;
  const totalPages = Math.ceil(total / limit);
  const startIndex = (page - 1) * limit;

  const data = result.slice(startIndex, startIndex + limit).map(addOverdue);

  return {
    data,
    meta: {
      page,
      limit,
      total,
      totalPages,
    },
  };
}

export { isOverdue, addOverdue, listTasks };
