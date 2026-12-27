import "dotenv/config";
import fs from "node:fs";
import mysql from "mysql2/promise";

function buildSslConfig() {
  const sslMode = (process.env.DB_SSL || "").trim().toLowerCase();
  if (!sslMode || sslMode === "false" || sslMode === "0" || sslMode === "disable") {
    return undefined;
  }

  const rejectUnauthorized =
    (process.env.DB_SSL_REJECT_UNAUTHORIZED || "true").trim().toLowerCase() !==
    "false";

  const caValue = process.env.DB_SSL_CA?.trim();
  if (caValue) {
    const ca = caValue.includes("BEGIN CERTIFICATE")
      ? caValue.replace(/\\n/g, "\n")
      : fs.readFileSync(caValue, "utf8");
    return { ca, rejectUnauthorized };
  }

  return { rejectUnauthorized };
}

function createPoolConfig() {
  const connectionUrl = (
    process.env.DATABASE_URL ||
    process.env.DB_URL ||
    ""
  ).trim();
  const ssl = buildSslConfig();

  const poolDefaults = {
    waitForConnections: true,
    connectionLimit: Number.parseInt(process.env.DB_CONNECTION_LIMIT || "10", 10),
    enableKeepAlive: true,
    keepAliveInitialDelay: 0,
    ...(ssl ? { ssl } : {}),
  };

  if (connectionUrl) {
    const parsed = new URL(connectionUrl);
    return {
      host: parsed.hostname,
      port: Number.parseInt(parsed.port || "3306", 10),
      user: decodeURIComponent(parsed.username),
      password: decodeURIComponent(parsed.password),
      database: parsed.pathname.replace(/^\//, ""),
      ...poolDefaults,
    };
  }

  return {
    host: process.env.DB_HOST || "localhost",
    port: Number.parseInt(process.env.DB_PORT || "3306", 10),
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_DATABASE,
    ...poolDefaults,
  };
}

const db = mysql.createPool(createPoolConfig());

export default db;