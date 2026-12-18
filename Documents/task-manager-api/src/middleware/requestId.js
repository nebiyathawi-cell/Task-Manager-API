
import { randomUUID } from "node:crypto";

function requestId(req, res, next) {
  const id = randomUUID();

  req.id = id;

  res.setHeader("X-Request-Id", id);

  next();
}

export default requestId;
