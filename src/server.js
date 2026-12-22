import app from "./app.js";
import { load } from "./db.js";

async function startServer() {
  await load();

  const PORT = process.env.PORT || 3000;

  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
}

startServer();
