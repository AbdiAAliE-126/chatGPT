import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import express from "express";
import cors from "cors";
import db from "./db/db.config.js";
import mainRouter from "./src/api/main.route.js";
import { errorHandler } from "./src/middleware/errorHandler.js";
import { ensureSchema } from "./src/api/chat/service/chat.service.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;
const rawCorsOrigin = process.env.CORS_ORIGIN || "http://localhost:5173";
const allowedOrigins = rawCorsOrigin
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

app.set("json spaces", 2);
app.use(
  cors({
    origin: allowedOrigins.length <= 1 ? allowedOrigins[0] : allowedOrigins,
  }),
);
app.use(express.json());

app.use("/api", mainRouter);

// Optional single-domain deploy (e.g., Yegara Host cPanel):
// if built frontend files are placed inside backend/public, serve them here.
const publicDir = path.join(__dirname, "public");
const indexHtmlPath = path.join(publicDir, "index.html");
if (fs.existsSync(indexHtmlPath)) {
  app.use(express.static(publicDir));
  app.use((req, res, next) => {
    if (req.method === "GET" && !req.path.startsWith("/api")) {
      return res.sendFile(indexHtmlPath);
    }
    return next();
  });
}

app.use(errorHandler);

async function startServer() {
  try {
    const connection = await db.getConnection();
    console.log("database connected", connection.threadId);

    connection.release();
    console.log("database connection released");

    await ensureSchema();

    app.listen(PORT, (err) => {
      if (err) {
        throw err;
      }
      console.log(`server is running on port ${PORT}`);
    });
  } catch (error) {
    console.log("Error starting server: ", error);
  }
}
startServer();
