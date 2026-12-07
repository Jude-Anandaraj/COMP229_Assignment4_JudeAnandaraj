import Qualification from "../models/qualification.model.js";
import extend from "lodash/extend.js";
import errorHandler from "../helpers/dbErrorHandler.js";

// Never take _id or __v from the request body
const cleanBody = (body = {}) => {
  const { _id, __v, ...fields } = body;
  return fields;
};

// POST api/qualifications - add new qualification
const create = async (req, res) => {
  const qualification = new Qualification(cleanBody(req.body));
  try {
    await qualification.save();
    return res.status(201).json({
      message: "Qualification added successfully!",
      qualification: qualification,
    });
  } catch (err) {
    return res.status(400).json({
      error: errorHandler.getErrorMessage(err),
    });
  }
};

// GET api/qualifications - get all qualifications
const list = async (req, res) => {
  try {
    let qualifications = await Qualification.find().sort({ order: 1, completion: 1 });
    res.json(qualifications);
  } catch (err) {
    return res.status(400).json({
      error: errorHandler.getErrorMessage(err),
    });
  }
};

// Finds the qualification with the id in the url and puts it in req.qualification
const qualificationByID = async (req, res, next, id) => {
  try {
    let qualification = await Qualification.findById(id);
    if (!qualification)
      return res.status(404).json({
        error: "Qualification not found",
      });
    req.qualification = qualification;
    next();
  } catch (err) {
    return res.status(400).json({
      error: "Could not retrieve qualification",
    });
  }
};

// GET api/qualifications/:id - get qualification by id
const read = (req, res) => {
  return res.json(req.qualification);
};

// PUT api/qualifications/:id - update qualification by id
const update = async (req, res) => {
  try {
    let qualification = req.qualification;
    const { _id, __v, ...changes } = req.body;
    qualification = extend(qualification, changes);
    await qualification.save();
    res.json(qualification);
  } catch (err) {
    return res.status(400).json({
      error: errorHandler.getErrorMessage(err),
    });
  }
};

// DELETE api/qualifications/:id - remove qualification by id
const remove = async (req, res) => {
  try {
    let qualification = req.qualification;
    let deletedQualification = await qualification.deleteOne();
    res.json(deletedQualification);
  } catch (err) {
    return res.status(400).json({
      error: errorHandler.getErrorMessage(err),
    });
  }
};

// DELETE api/qualifications - remove all qualifications
const removeAll = async (req, res) => {
  try {
    let result = await Qualification.deleteMany({});
    res.json({
      message: "All qualifications deleted",
      deletedCount: result.deletedCount,
    });
  } catch (err) {
    return res.status(400).json({
      error: errorHandler.getErrorMessage(err),
    });
  }
};

export default {
  create,
  qualificationByID,
  read,
  list,
  remove,
  removeAll,
  update,
};
