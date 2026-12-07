import User from "../models/user.model.js";
import jwt from "jsonwebtoken";
import { expressjwt } from "express-jwt";
import config from "./../../config/config.js";

const TOKEN_LIFETIME_MS = 24 * 60 * 60 * 1000; // 1 day

// POST auth/signin - check the email and password and send back a JWT token
const signin = async (req, res) => {
  try {
    const email = (req.body.email || "").trim();
    const password = req.body.password || "";
    if (!email || !password) {
      return res.status(400).json({ error: "Email and password are required." });
    }
    let user = await User.findOne({ email });
    if (!user || !user.authenticate(password)) {
      return res.status(401).json({ error: "Email and password don't match." });
    }
    // The role goes in the token so the routes can check admin rights
    const token = jwt.sign(
      { _id: user._id, role: user.role || "user" },
      config.jwtSecret,
      { expiresIn: TOKEN_LIFETIME_MS / 1000 }
    );
    res.cookie("t", token, {
      httpOnly: true,
      sameSite: "lax",
      maxAge: TOKEN_LIFETIME_MS,
    });
    return res.json({
      token,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role || "user",
      },
    });
  } catch (err) {
    return res.status(401).json({ error: "Could not sign in" });
  }
};

// GET auth/signout - remove the token cookie
const signout = (req, res) => {
  res.clearCookie("t");
  return res.status(200).json({
    message: "signed out",
  });
};

// Protected routes: needs "Authorization: Bearer <token>" (or the "t" cookie).
// The decoded token ({ _id, role }) is put in req.auth
const requireSignin = expressjwt({
  secret: config.jwtSecret,
  algorithms: ["HS256"],
  requestProperty: "auth",
  getToken: (req) => {
    const header = req.headers.authorization || "";
    if (header.startsWith("Bearer ")) return header.slice(7);
    if (req.cookies && req.cookies.t) return req.cookies.t;
    return undefined;
  },
});

// Only the admin can create, update and delete
const isAdmin = (req, res, next) => {
  if (!req.auth || req.auth.role !== "admin") {
    return res.status(403).json({
      error: "Only the admin can do this",
    });
  }
  next();
};

// A user can only change their own account (the admin can change any account)
const hasAuthorization = (req, res, next) => {
  const ownAccount = req.profile && req.auth && req.profile._id == req.auth._id;
  const admin = req.auth && req.auth.role === "admin";
  if (!ownAccount && !admin) {
    return res.status(403).json({
      error: "User is not authorized",
    });
  }
  next();
};

export default { signin, signout, requireSignin, isAdmin, hasAuthorization };
