import User from "../models/user.model.js";
import extend from "lodash/extend.js";
import errorHandler from "../helpers/dbErrorHandler.js";

// POST api/users - add new user (sign up)
// Sign up only takes the name, email and password. The role is always
// "user" here, so nobody can make themselves admin from the form.
const create = async (req, res) => {
  const { name, email, password } = req.body;
  const user = new User({ name, email, password, role: "user" });
  try {
    await user.save();
    return res.status(201).json({
      message: "Successfully signed up!",
    });
  } catch (err) {
    return res.status(400).json({
      error: errorHandler.getErrorMessage(err),
    });
  }
};

// GET api/users - get all users (only the name, email and dates, not the password)
const list = async (req, res) => {
  try {
    let users = await User.find().select("name email role updated created");
    res.json(users);
  } catch (err) {
    return res.status(400).json({
      error: errorHandler.getErrorMessage(err),
    });
  }
};

// Finds the user with the id in the url and puts it in req.profile
const userByID = async (req, res, next, id) => {
  try {
    let user = await User.findById(id);
    if (!user)
      return res.status(404).json({
        error: "User not found",
      });
    req.profile = user;
    next();
  } catch (err) {
    return res.status(400).json({
      error: "Could not retrieve user",
    });
  }
};

// GET api/users/:id - get user by id
const read = (req, res) => {
  req.profile.hashed_password = undefined;
  req.profile.salt = undefined;
  return res.json(req.profile);
};

// PUT api/users/:id - update user by id
const update = async (req, res) => {
  try {
    let user = req.profile;
    // Only these fields can be changed (not the role or the password hash)
    const changes = {};
    for (const field of ["name", "email", "password"]) {
      if (req.body[field] !== undefined) changes[field] = req.body[field];
    }
    user = extend(user, changes);
    user.updated = Date.now();
    await user.save();
    user.hashed_password = undefined;
    user.salt = undefined;
    res.json(user);
  } catch (err) {
    return res.status(400).json({
      error: errorHandler.getErrorMessage(err),
    });
  }
};

// DELETE api/users/:id - remove user by id
const remove = async (req, res) => {
  try {
    let user = req.profile;
    let deletedUser = await user.deleteOne();
    deletedUser.hashed_password = undefined;
    deletedUser.salt = undefined;
    res.json(deletedUser);
  } catch (err) {
    return res.status(400).json({
      error: errorHandler.getErrorMessage(err),
    });
  }
};

// DELETE api/users - remove all users (the admin account is kept)
const removeAll = async (req, res) => {
  try {
    let result = await User.deleteMany({ role: { $ne: "admin" } });
    res.json({
      message: "All users deleted",
      deletedCount: result.deletedCount,
    });
  } catch (err) {
    return res.status(400).json({
      error: errorHandler.getErrorMessage(err),
    });
  }
};

export default { create, userByID, read, list, remove, removeAll, update };
