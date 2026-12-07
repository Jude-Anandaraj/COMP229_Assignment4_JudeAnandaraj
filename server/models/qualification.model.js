import mongoose from "mongoose";

// Qualification collection - this is for my education page
const QualificationSchema = new mongoose.Schema({
  title: {
    type: String,
    trim: true,
    required: "Title is required",
  },
  firstname: {
    type: String,
    trim: true,
    required: "First name is required",
  },
  lastname: {
    type: String,
    trim: true,
    required: "Last name is required",
  },
  email: {
    type: String,
    trim: true,
    match: [/.+\@.+\..+/, "Please fill a valid email address"],
    required: "Email is required",
  },
  completion: {
    type: Date,
  },
  description: {
    type: String,
    trim: true,
  },
  // Extra details shown on the Education page
  program: { type: String, trim: true }, // e.g. "Game Programming (Co-op)"
  school: { type: String, trim: true },
  place: { type: String, trim: true },
  start: { type: String, trim: true }, // e.g. "January 2026"
  end: { type: String, trim: true }, // e.g. "December 2028"
  status: { type: String, trim: true }, // e.g. "In progress"
  courses: [{ type: String, trim: true }],
  order: { type: Number, default: 0 }, // position on the page
});

export default mongoose.model("Qualification", QualificationSchema);
