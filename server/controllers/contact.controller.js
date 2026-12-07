import Contact from "../models/contact.model.js";
import User from "../models/user.model.js";
import extend from "lodash/extend.js";
import errorHandler from "../helpers/dbErrorHandler.js";

// Never take _id or __v from the request body
const cleanBody = (body = {}) => {
  const { _id, __v, ...fields } = body;
  return fields;
};

// POST api/contacts - add new contact
const create = async (req, res) => {
  const contact = new Contact(cleanBody(req.body));
  try {
    await contact.save();
    return res.status(201).json({
      message: "Contact added successfully!",
      contact: contact,
    });
  } catch (err) {
    return res.status(400).json({
      error: errorHandler.getErrorMessage(err),
    });
  }
};

// The admin sees every contact. A user can only read the messages sent
// with their own email address (other people's messages stay private).
const visibleFilter = async (req) => {
  if (req.auth.role === "admin") return {};
  const user = await User.findById(req.auth._id).select("email");
  return { email: user ? user.email : "" };
};

// GET api/contacts - get all contacts
const list = async (req, res) => {
  try {
    let contacts = await Contact.find(await visibleFilter(req)).sort({ created: -1 });
    res.json(contacts);
  } catch (err) {
    return res.status(400).json({
      error: errorHandler.getErrorMessage(err),
    });
  }
};

// Finds the contact with the id in the url and puts it in req.contact
const contactByID = async (req, res, next, id) => {
  try {
    let contact = await Contact.findById(id);
    if (!contact)
      return res.status(404).json({
        error: "Contact not found",
      });
    req.contact = contact;
    next();
  } catch (err) {
    return res.status(400).json({
      error: "Could not retrieve contact",
    });
  }
};

// GET api/contacts/:id - get contact by id
const read = async (req, res) => {
  const filter = await visibleFilter(req);
  if (filter.email !== undefined && filter.email !== req.contact.email) {
    return res.status(403).json({ error: "User is not authorized" });
  }
  return res.json(req.contact);
};

// PUT api/contacts/:id - update contact by id
const update = async (req, res) => {
  try {
    let contact = req.contact;
    const { _id, __v, ...changes } = req.body;
    contact = extend(contact, changes);
    await contact.save();
    res.json(contact);
  } catch (err) {
    return res.status(400).json({
      error: errorHandler.getErrorMessage(err),
    });
  }
};

// DELETE api/contacts/:id - remove contact by id
const remove = async (req, res) => {
  try {
    let contact = req.contact;
    let deletedContact = await contact.deleteOne();
    res.json(deletedContact);
  } catch (err) {
    return res.status(400).json({
      error: errorHandler.getErrorMessage(err),
    });
  }
};

// DELETE api/contacts - remove all contacts
const removeAll = async (req, res) => {
  try {
    let result = await Contact.deleteMany({});
    res.json({
      message: "All contacts deleted",
      deletedCount: result.deletedCount,
    });
  } catch (err) {
    return res.status(400).json({
      error: errorHandler.getErrorMessage(err),
    });
  }
};

export default { create, contactByID, read, list, remove, removeAll, update };
