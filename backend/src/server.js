import "dotenv/config";
import { createApp } from "./app.js";
import { connectDatabase } from "./config/db.js";

const port = process.env.PORT || 5001;

async function start() {
  try {
    await connectDatabase(process.env.MONGODB_URI);
    createApp().listen(port, () =>
      console.log(`Server listening on http://localhost:${port}`),
    );
  } catch (error) {
    console.error(`Unable to start server: ${error.message}`);
    process.exit(1);
  }
}

start();
