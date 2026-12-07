import User from "../models/user.model.js";
import config from "../../config/config.js";

/*
 * Creates the hardcoded admin account (config.admin) in the database.
 * If a user with that email already exists, it makes sure the role is
 * "admin" and the password is the hardcoded one.
 */
const seedAdmin = async () => {
  try {
    const existing = await User.findOne({ email: config.admin.email });
    if (existing) {
      // Keep the account in sync with the hardcoded credentials
      // (e.g. an older account with this email and another password)
      let changed = false;
      if (existing.role !== "admin") {
        existing.role = "admin";
        changed = true;
      }
      if (!existing.authenticate(config.admin.password)) {
        existing.password = config.admin.password;
        changed = true;
      }
      if (changed) {
        await existing.save();
        console.log("Admin account updated: %s", config.admin.email);
      }
      return;
    }
    const admin = new User({
      name: config.admin.name,
      email: config.admin.email,
      password: config.admin.password,
      role: "admin",
    });
    await admin.save();
    console.log("Admin account created: %s", config.admin.email);
  } catch (err) {
    console.error("Could not create the admin account:", err.message);
  }
};

export default seedAdmin;
