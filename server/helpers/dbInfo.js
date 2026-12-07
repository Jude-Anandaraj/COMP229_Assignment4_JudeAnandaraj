import mongoose from "mongoose";
import config from "../../config/config.js";

const STATES = ["disconnected", "connected", "connecting", "disconnecting"];
const COLLECTIONS = ["users", "projects", "qualifications", "contacts"];

// Only the cluster host from the url - never the user name or password
export function clusterHost(uri = config.mongoUri) {
  const match = /^mongodb(?:\+srv)?:\/\/(?:[^@/]*@)?([^/?]+)/.exec(uri || "");
  return match ? match[1] : "unknown";
}

export function databaseKind(uri = config.mongoUri) {
  if (/mongodb\.net/.test(uri)) return "MongoDB Atlas";
  if (/127\.0\.0\.1|localhost/.test(uri)) return "Local MongoDB";
  return "MongoDB";
}

/*
 * Information about the database the server is connected to.
 * Used by the status page (GET /) and GET /api/status.
 */
export async function getDbInfo() {
  const connection = mongoose.connection;
  const info = {
    state: STATES[connection.readyState] || "unknown",
    kind: databaseKind(),
    cluster: clusterHost(),
    database: connection.name || null,
    pingMs: null,
    collections: {},
    mongooseVersion: mongoose.version,
  };
  if (connection.readyState !== 1) {
    return info;
  }
  try {
    const started = performance.now();
    await connection.db.admin().ping();
    info.pingMs = Math.round(performance.now() - started);
  } catch {
    info.pingMs = null;
  }
  for (const name of COLLECTIONS) {
    try {
      info.collections[name] = await connection.db.collection(name).countDocuments();
    } catch {
      info.collections[name] = null;
    }
  }
  return info;
}
