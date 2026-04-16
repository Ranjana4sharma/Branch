import { NextResponse } from "next/server";

/**
 * If MongoDB is unreachable (e.g. Atlas IP not whitelisted), return a helpful JSON response.
 */
export function mongoConnectionResponse(error) {
  const name = error?.name || "";
  const msg = String(error?.message || "");

  const isNetwork =
    name === "MongooseServerSelectionError" ||
    name === "MongoServerSelectionError" ||
    msg.includes("whitelist") ||
    msg.includes("Server selection timed out") ||
    msg.includes("ECONNREFUSED");

  if (!isNetwork) return null;

  const localUri = process.env.MONGODB_URI?.includes("127.0.0.1") ||
    process.env.MONGODB_URI?.includes("localhost");
  const refused = msg.includes("ECONNREFUSED");

  let hint;
  let docs = "https://www.mongodb.com/docs/atlas/security-whitelist/";

  if (refused || localUri) {
    hint =
      'MongoDB is not reachable on this machine. If .env.local uses mongodb://127.0.0.1:27017/lms, run: npm run db:up (Docker required). Then restart "npm run dev".';
    docs = "https://docs.docker.com/get-docker/";
  } else {
    hint =
      "MongoDB Atlas blocked this connection. Atlas → Network Access → Add IP Address → your current IP (or 0.0.0.0/0 for dev only). The database name \"lms\" is created automatically on first save.";
  }

  return NextResponse.json(
    {
      error: "Database unreachable",
      hint,
      docs,
    },
    { status: 503 }
  );
}
