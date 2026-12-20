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

export { isOverdue, addOverdue };