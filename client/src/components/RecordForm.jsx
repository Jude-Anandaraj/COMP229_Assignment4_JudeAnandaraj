import { useEffect, useState } from "react";
import FormField from "./FormField.jsx";

// Owner details every record needs (required by the backend models)
export const ownerDefaults = {
  firstname: "Jude",
  lastname: "Anandaraj",
  email: "gerryn.017@gmail.com",
};

/*
 * Turns a record from the API into form values (all strings),
 * and form values back into a record for the API.
 * Field types: "text", "date", "number", "textarea",
 * "comma" (list typed as a, b, c) and "lines" (list, one per line).
 */
function toFormValues(fields, record) {
  const values = {};
  for (const field of fields) {
    const value = record?.[field.name];
    if (field.type === "comma") values[field.name] = (value || []).join(", ");
    else if (field.type === "lines") values[field.name] = (value || []).join("\n");
    else if (field.type === "date") values[field.name] = value ? String(value).slice(0, 10) : "";
    else values[field.name] = value === undefined || value === null ? "" : String(value);
  }
  return values;
}

function toRecord(fields, values) {
  const record = {};
  for (const field of fields) {
    const value = values[field.name];
    if (field.type === "comma") {
      record[field.name] = value.split(",").map((item) => item.trim()).filter(Boolean);
    } else if (field.type === "lines") {
      record[field.name] = value.split("\n").map((item) => item.trim()).filter(Boolean);
    } else if (field.type === "date") {
      record[field.name] = value || null;
    } else if (field.type === "number") {
      record[field.name] = value === "" ? 0 : Number(value);
    } else {
      record[field.name] = value.trim();
    }
  }
  return record;
}

function validate(fields, values) {
  const errors = {};
  for (const field of fields) {
    const value = String(values[field.name] || "").trim();
    if (field.required && !value) errors[field.name] = `Enter ${field.label.toLowerCase()}.`;
    if (field.name === "email" && value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
      errors.email = "Enter an email address like name@example.com.";
    }
  }
  return errors;
}

/*
 * Admin form to add or edit one record. "fields" describes the inputs;
 * fields with half: true sit side by side.
 */
export default function RecordForm({ id, heading, fields, record, onSave, onCancel, saveLabel }) {
  const [values, setValues] = useState(() => toFormValues(fields, record || ownerDefaults));
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);

  // Start again when switching between "add" and editing another record
  useEffect(() => {
    setValues(toFormValues(fields, record || ownerDefaults));
    setErrors({});
    setFormError("");
  }, [fields, record]);

  function updateField(event) {
    const { name, value } = event.target;
    setValues((current) => ({ ...current, [name]: value }));
  }

  async function submit(event) {
    event.preventDefault();
    const nextErrors = validate(fields, values);
    setErrors(nextErrors);
    setFormError("");
    if (Object.keys(nextErrors).length > 0) return;
    setSaving(true);
    try {
      await onSave(toRecord(fields, values));
      if (!record) setValues(toFormValues(fields, ownerDefaults));
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSaving(false);
    }
  }

  // Group half-width fields in pairs so they share a row
  const rows = [];
  for (const field of fields) {
    const last = rows[rows.length - 1];
    if (field.half && last && last.length === 1 && last[0].half) last.push(field);
    else rows.push([field]);
  }

  const renderField = (field) => (
    <FormField
      key={field.name}
      id={`${id}-${field.name}`}
      name={field.name}
      label={field.label}
      type={["date", "number"].includes(field.type) ? field.type : "text"}
      multiline={["textarea", "lines"].includes(field.type)}
      placeholder={field.placeholder}
      value={values[field.name]}
      onChange={updateField}
      error={errors[field.name]}
    />
  );

  return (
    <form id={id} className="contact-form" onSubmit={submit} noValidate style={{ marginTop: "2.5rem" }}>
      <h2>{heading}</h2>
      {rows.map((row) =>
        row.length === 2 ? (
          <div className="name-row" key={row[0].name}>
            {row.map(renderField)}
          </div>
        ) : (
          renderField(row[0])
        ),
      )}
      {formError && (
        <p className="field-error" role="alert">
          {formError}
        </p>
      )}
      <div className="hero-actions">
        <button className="button" type="submit" disabled={saving}>
          {saving ? "Saving..." : saveLabel}
        </button>
        {onCancel && (
          <button className="button button-ghost" type="button" onClick={onCancel}>
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}
