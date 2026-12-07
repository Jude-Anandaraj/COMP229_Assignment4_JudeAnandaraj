import Project from "../models/project.model.js";
import extend from "lodash/extend.js";
import errorHandler from "../helpers/dbErrorHandler.js";

// Never take _id or __v from the request body
const cleanBody = (body = {}) => {
  const { _id, __v, ...fields } = body;
  return fields;
};

// POST api/projects - add new project
const create = async (req, res) => {
  const project = new Project(cleanBody(req.body));
  try {
    await project.save();
    return res.status(201).json({
      message: "Project added successfully!",
      project: project,
    });
  } catch (err) {
    return res.status(400).json({
      error: errorHandler.getErrorMessage(err),
    });
  }
};

// GET api/projects - get all projects
const list = async (req, res) => {
  try {
    let projects = await Project.find().sort({ order: 1, completion: 1 });
    res.json(projects);
  } catch (err) {
    return res.status(400).json({
      error: errorHandler.getErrorMessage(err),
    });
  }
};

// Finds the project with the id in the url and puts it in req.project
const projectByID = async (req, res, next, id) => {
  try {
    let project = await Project.findById(id);
    if (!project)
      return res.status(404).json({
        error: "Project not found",
      });
    req.project = project;
    next();
  } catch (err) {
    return res.status(400).json({
      error: "Could not retrieve project",
    });
  }
};

// GET api/projects/:id - get project by id
const read = (req, res) => {
  return res.json(req.project);
};

// PUT api/projects/:id - update project by id
const update = async (req, res) => {
  try {
    let project = req.project;
    const { _id, __v, ...changes } = req.body;
    project = extend(project, changes);
    await project.save();
    res.json(project);
  } catch (err) {
    return res.status(400).json({
      error: errorHandler.getErrorMessage(err),
    });
  }
};

// DELETE api/projects/:id - remove project by id
const remove = async (req, res) => {
  try {
    let project = req.project;
    let deletedProject = await project.deleteOne();
    res.json(deletedProject);
  } catch (err) {
    return res.status(400).json({
      error: errorHandler.getErrorMessage(err),
    });
  }
};

// DELETE api/projects - remove all projects
const removeAll = async (req, res) => {
  try {
    let result = await Project.deleteMany({});
    res.json({
      message: "All projects deleted",
      deletedCount: result.deletedCount,
    });
  } catch (err) {
    return res.status(400).json({
      error: errorHandler.getErrorMessage(err),
    });
  }
};

export default { create, projectByID, read, list, remove, removeAll, update };
