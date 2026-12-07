import dns from "dns";
import mongoose from "mongoose";
import config from "../config/config.js";
import Project from "./models/project.model.js";
import Qualification from "./models/qualification.model.js";
import { projects, qualifications } from "./data/portfolioContent.js";

/*
 * npm run seed
 * Saves my portfolio projects and education in the database.
 * A record with the same title (or a "match" title) is updated, not duplicated.
 * Nothing else in the database is changed or deleted.
 */
async function upsert(Model, items) {
  for (const { match = [], ...item } of items) {
    const existing = await Model.findOne({ title: { $in: [item.title, ...match] } });
    if (existing) {
      existing.set(item);
      await existing.save();
      console.log("  updated  %s", item.title);
    } else {
      await new Model(item).save();
      console.log("  added    %s", item.title);
    }
  }
}

async function connect() {
  try {
    await mongoose.connect(config.mongoUri);
  } catch (err) {
    if (!/querySrv|EBADRESP|ENOTFOUND/.test(err.message)) throw err;
    dns.setServers(["1.1.1.1", "8.8.8.8"]);
    await mongoose.connect(config.mongoUri);
  }
}

try {
  await connect();
  console.log("Seeding %s ...", mongoose.connection.name);
  console.log("Projects:");
  await upsert(Project, projects);
  console.log("Education:");
  await upsert(Qualification, qualifications);
  console.log("Done.");
} catch (err) {
  console.error("Seed failed:", err.message);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
