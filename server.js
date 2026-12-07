import dns from "dns";
import config from "./config/config.js";
import app from "./server/express.js";
import mongoose from "mongoose";
import seedAdmin from "./server/helpers/seedAdmin.js";
import printBanner from "./server/helpers/banner.js";

// Connect to my MongoDB database (Portfolio)
mongoose.Promise = global.Promise;

// Some networks (e.g. a phone hotspot) answer the Atlas "mongodb+srv" lookup
// with a bad DNS response. If that happens, retry with public DNS servers.
async function connectToDatabase() {
  try {
    await mongoose.connect(config.mongoUri);
  } catch (err) {
    const dnsProblem = /querySrv|ENOTFOUND|EBADRESP|ECONNREFUSED/.test(err.message);
    if (!dnsProblem || !config.mongoUri.startsWith("mongodb+srv")) throw err;
    console.warn("Database lookup failed (%s), retrying with public DNS...", err.message);
    dns.setServers(["1.1.1.1", "8.8.8.8"]);
    await mongoose.connect(config.mongoUri);
  }
}

connectToDatabase()
  .then(async () => {
    // Make sure the hardcoded admin account exists in the database
    await seedAdmin();
    await printBanner();
  })
  .catch((err) => {
    console.error("Unable to connect to the database:", err.message);
  });
mongoose.connection.on("error", (err) => {
  console.error("Database error:", err.message);
});

app.listen(config.port, (err) => {
  if (err) {
    console.log(err);
  }
  console.info("Server started on port %s, connecting to the database...", config.port);
});
