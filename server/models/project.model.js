import mongoose from "mongoose";

// Project collection - one document for each project in my portfolio
const ProjectSchema = new mongoose.Schema({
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
  // Extra details shown on the Projects page
  kind: { type: String, trim: true }, // e.g. "Escape-room game"
  image: { type: String, trim: true }, // e.g. "/images/no-way-out.webp"
  imageAlt: { type: String, trim: true },
  tools: [{ type: String, trim: true }], // e.g. ["Unity", "C#"]
  role: { type: String, trim: true },
  outcome: { type: String, trim: true },
  href: { type: String, trim: true }, // link to the live project
  order: { type: Number, default: 0 }, // position on the page
});

export default mongoose.model("Project", ProjectSchema);
