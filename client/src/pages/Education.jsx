import { useEffect, useState } from "react";
import AdminActions from "../components/AdminActions.jsx";
import RecordForm from "../components/RecordForm.jsx";
import SignInPrompt from "../components/SignInPrompt.jsx";
import useRecords from "../components/useRecords.js";
import { useAuth } from "../context/AuthContext.jsx";
import { qualificationsApi } from "../api.js";

// Inputs for the admin's add / edit form
const educationFields = [
  { name: "title", label: "Credential", required: true, placeholder: "Ontario College Advanced Diploma" },
  { name: "program", label: "Program", placeholder: "Game Programming (Co-op)", half: true },
  { name: "status", label: "Status", placeholder: "In progress", half: true },
  { name: "school", label: "School", half: true },
  { name: "place", label: "City", placeholder: "Toronto, ON", half: true },
  { name: "start", label: "Start", placeholder: "January 2026", half: true },
  { name: "end", label: "End", placeholder: "December 2028", half: true },
  { name: "description", label: "Details", type: "textarea" },
  { name: "courses", label: "Courses (one per line)", type: "lines" },
  { name: "completion", label: "Completion date", type: "date", half: true },
  { name: "order", label: "Position on page", type: "number", half: true },
  { name: "firstname", label: "First name", required: true, half: true },
  { name: "lastname", label: "Last name", required: true, half: true },
  { name: "email", label: "Email", required: true },
];

function formatDate(value) {
  return new Date(value).toLocaleDateString("en-CA", {
    year: "numeric",
    month: "long",
    timeZone: "UTC",
  });
}

/*
 * Education page: every qualification comes from the database
 * (GET /api/qualifications). Signed in users can read them;
 * the admin can also add, edit, and delete.
 */
export default function Education() {
  const { isSignedIn, isAdmin } = useAuth();
  const { records: items, loading, error, setError, reload } = useRecords(qualificationsApi);
  const [editing, setEditing] = useState(null);

  useEffect(() => {
    document.title = "Education | Jude Anandaraj";
  }, []);

  function startEdit(item) {
    setEditing(item);
    document.getElementById("education-form")?.scrollIntoView({ behavior: "smooth" });
  }

  async function saveItem(item) {
    if (editing) {
      await qualificationsApi.update(editing._id, item);
      setEditing(null);
    } else {
      await qualificationsApi.create(item);
    }
    await reload();
  }

  async function deleteItem(id) {
    try {
      await qualificationsApi.remove(id);
      if (editing?._id === id) setEditing(null);
      await reload();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="page">
      <header className="page-intro">
        <p className="kicker">Education</p>
        <h1>Qualifications</h1>
        {isSignedIn && <p className="lede">The diploma, the years, and the school.</p>}
      </header>

      {!isSignedIn && <SignInPrompt what="education" />}

      {isSignedIn && (
        <>
          {error && (
            <p className="field-error" role="alert">
              {error}
            </p>
          )}
          {loading && items.length === 0 && <p>Loading education...</p>}
          {!loading && !error && items.length === 0 && <p>No education yet.</p>}

          <ol className="education-list">
            {items.map((item) => (
              <li className="education-item" key={item._id}>
                <p className="education-years">
                  {item.start || item.end ? (
                    <>
                      {item.start}
                      {item.start && item.end && <span> – </span>}
                      {item.end}
                    </>
                  ) : (
                    item.completion && formatDate(item.completion)
                  )}
                </p>
                <div>
                  {item.status && <p className="kicker">{item.status}</p>}
                  <h2>{item.title}</h2>
                  {item.program && <p className="education-program">{item.program}</p>}
                  {(item.school || item.place) && (
                    <p>{[item.school, item.place].filter(Boolean).join(", ")}</p>
                  )}
                  {item.description && <p>{item.description}</p>}
                  {item.courses?.length > 0 && (
                    <>
                      <h3>Courses</h3>
                      <ul className="course-list">
                        {item.courses.map((course) => (
                          <li key={course}>{course}</li>
                        ))}
                      </ul>
                    </>
                  )}
                  {isAdmin && (
                    <AdminActions
                      onEdit={() => startEdit(item)}
                      onDelete={() => deleteItem(item._id)}
                    />
                  )}
                </div>
              </li>
            ))}
          </ol>

          {isAdmin && (
            <RecordForm
              id="education-form"
              heading={editing ? `Edit "${editing.title}"` : "Add education"}
              fields={educationFields}
              record={editing}
              onSave={saveItem}
              onCancel={editing ? () => setEditing(null) : null}
              saveLabel={editing ? "Save education" : "Add education"}
            />
          )}
        </>
      )}
    </div>
  );
}
