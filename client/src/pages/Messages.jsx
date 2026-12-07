import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import FormField from "../components/FormField.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { contactsApi } from "../api.js";

function validateContact(values) {
  const fieldErrors = {};
  if (!values.firstname.trim()) fieldErrors.firstname = "Enter a first name.";
  if (!values.lastname.trim()) fieldErrors.lastname = "Enter a last name.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) {
    fieldErrors.email = "Enter an email address like name@example.com.";
  }
  return fieldErrors;
}

function formatDateTime(value) {
  return value
    ? new Date(value).toLocaleString("en-CA", { dateStyle: "medium", timeStyle: "short" })
    : "";
}

/*
 * Messages from the contact form, read from the contacts collection.
 * Admin: every message, with edit and delete.
 * User: only the messages sent with their own email (read only).
 */
export default function Messages() {
  const { isAdmin } = useAuth();
  const [contacts, setContacts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [notice, setNotice] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [formValues, setFormValues] = useState(null);
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [confirmId, setConfirmId] = useState(null);

  useEffect(() => {
    document.title = "Messages | Jude Anandaraj";
  }, []);

  const loadContacts = useCallback(async () => {
    setLoading(true);
    setLoadError("");
    try {
      setContacts(await contactsApi.list());
    } catch (error) {
      setLoadError(error.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadContacts();
  }, [loadContacts]);

  function startEdit(contact) {
    setEditingId(contact._id);
    setFormValues({
      firstname: contact.firstname || "",
      lastname: contact.lastname || "",
      email: contact.email || "",
      contactNumber: contact.contactNumber || "",
      message: contact.message || "",
    });
    setFieldErrors({});
    setFormError("");
    setNotice("");
    setConfirmId(null);
  }

  function cancelEdit() {
    setEditingId(null);
    setFormValues(null);
  }

  function updateField(event) {
    const { name, value } = event.target;
    setFormValues((current) => ({ ...current, [name]: value }));
  }

  async function saveContact(event) {
    event.preventDefault();
    const nextErrors = validateContact(formValues);
    setFieldErrors(nextErrors);
    setFormError("");
    if (Object.keys(nextErrors).length > 0) {
      return;
    }
    try {
      await contactsApi.update(editingId, {
        firstname: formValues.firstname.trim(),
        lastname: formValues.lastname.trim(),
        email: formValues.email.trim(),
        contactNumber: formValues.contactNumber.trim(),
        message: formValues.message.trim(),
      });
      cancelEdit();
      setNotice("The message was updated.");
      await loadContacts();
    } catch (error) {
      setFormError(error.message);
    }
  }

  async function deleteContact(id) {
    setNotice("");
    try {
      await contactsApi.remove(id);
      setConfirmId(null);
      if (editingId === id) cancelEdit();
      setNotice("The message was deleted.");
      await loadContacts();
    } catch (error) {
      setLoadError(error.message);
    }
  }

  return (
    <div className="page">
      <header className="page-intro">
        <p className="kicker">Contact form</p>
        <h1>Messages</h1>
        <p className="lede">
          {isAdmin ? "Messages sent from the contact form." : "Messages you have sent."}
        </p>
      </header>

      {notice && (
        <p className="kicker" role="status">
          {notice}
        </p>
      )}
      {loadError && (
        <p className="field-error" role="alert">
          {loadError}
        </p>
      )}
      {loading && <p>Loading messages...</p>}
      {!loading && !loadError && contacts.length === 0 && (
        <div className="hero-actions">
          <p>No messages yet.</p>
          <Link className="text-link" to="/contact">
            Send one from the contact page
          </Link>
        </div>
      )}

      {contacts.length > 0 && (
        <ol className="education-list">
          {contacts.map((contact) => (
            <li className="education-item" key={contact._id}>
              <p className="education-years">{formatDateTime(contact.created)}</p>
              {editingId === contact._id ? (
                <form className="contact-form" onSubmit={saveContact} noValidate>
                  <div className="name-row">
                    <FormField
                      id="edit-firstname"
                      name="firstname"
                      label="First name"
                      value={formValues.firstname}
                      onChange={updateField}
                      error={fieldErrors.firstname}
                    />
                    <FormField
                      id="edit-lastname"
                      name="lastname"
                      label="Last name"
                      value={formValues.lastname}
                      onChange={updateField}
                      error={fieldErrors.lastname}
                    />
                  </div>
                  <div className="name-row">
                    <FormField
                      id="edit-email"
                      name="email"
                      label="Email"
                      type="email"
                      value={formValues.email}
                      onChange={updateField}
                      error={fieldErrors.email}
                    />
                    <FormField
                      id="edit-contactNumber"
                      name="contactNumber"
                      label="Contact number"
                      type="tel"
                      value={formValues.contactNumber}
                      onChange={updateField}
                    />
                  </div>
                  <FormField
                    id="edit-message"
                    name="message"
                    label="Message"
                    multiline
                    value={formValues.message}
                    onChange={updateField}
                  />
                  {formError && (
                    <p className="field-error" role="alert">
                      {formError}
                    </p>
                  )}
                  <div className="hero-actions">
                    <button className="button" type="submit">
                      Save message
                    </button>
                    <button className="button button-ghost" type="button" onClick={cancelEdit}>
                      Cancel
                    </button>
                  </div>
                </form>
              ) : (
                <div>
                  <h2>
                    {contact.firstname} {contact.lastname}
                  </h2>
                  <p>
                    {contact.email}
                    {contact.contactNumber && ` · ${contact.contactNumber}`}
                  </p>
                  {contact.message && <p>{contact.message}</p>}
                  {isAdmin && (
                    <div className="hero-actions">
                      {confirmId === contact._id ? (
                        <>
                          <button
                            className="button"
                            type="button"
                            onClick={() => deleteContact(contact._id)}
                          >
                            Yes, delete
                          </button>
                          <button
                            className="button button-ghost"
                            type="button"
                            onClick={() => setConfirmId(null)}
                          >
                            Cancel
                          </button>
                        </>
                      ) : (
                        <>
                          <button
                            className="button button-ghost"
                            type="button"
                            onClick={() => startEdit(contact)}
                          >
                            Edit
                          </button>
                          <button
                            className="button button-ghost"
                            type="button"
                            onClick={() => setConfirmId(contact._id)}
                          >
                            Delete
                          </button>
                        </>
                      )}
                    </div>
                  )}
                </div>
              )}
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
