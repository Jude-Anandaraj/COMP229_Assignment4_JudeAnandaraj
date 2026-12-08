import { useEffect, useState } from "react";
import AdminActions from "../components/AdminActions.jsx";
import RecordForm from "../components/RecordForm.jsx";
import SignInPrompt from "../components/SignInPrompt.jsx";
import useRecords from "../components/useRecords.js";
import { useAuth } from "../context/AuthContext.jsx";
import { projectsApi } from "../api.js";

// Inputs for the admin's add / edit form
const projectFields = [
  { name: "title", label: "Title", required: true, half: true },
  { name: "kind", label: "Type", placeholder: "Escape-room game", half: true },
  { name: "tools", label: "Tools", type: "comma", placeholder: "Unity, C#, Blender" },
  { name: "role", label: "My role", type: "textarea" },
  { name: "outcome", label: "Outcome", type: "textarea" },
  { name: "description", label: "Short description", type: "textarea" },
  { name: "image", label: "Image path", placeholder: "/images/no-way-out.webp", half: true },
  { name: "imageAlt", label: "Image description", half: true },
  { name: "href", label: "Live link", placeholder: "https://...", half: true },
  { name: "completion", label: "Completion date", type: "date", half: true },
  { name: "firstname", label: "First name", required: true, half: true },
  { name: "lastname", label: "Last name", required: true, half: true },
  { name: "email", label: "Email", required: true, half: true },
  { name: "order", label: "Position on page", type: "number", half: true },
];

/*
 * Projects page: every project comes from the database (GET /api/projects).
 * Signed in users can read them; the admin can also add, edit, and delete.
 */
export default function Projects() {
  const { isSignedIn, isAdmin } = useAuth();
  const { records: projects, loading, error, setError, reload } = useRecords(projectsApi);
  const [editing, setEditing] = useState(null);

  useEffect(() => {
    document.title = "Projects | Jude Anandaraj";
  }, []);

  function startEdit(project) {
    setEditing(project);
    document.getElementById("project-form")?.scrollIntoView({ behavior: "smooth" });
  }

  async function saveProject(project) {
    if (editing) {
      await projectsApi.update(editing._id, project);
      setEditing(null);
    } else {
      await projectsApi.create(project);
    }
    await reload();
  }

  async function deleteProject(id) {
    try {
      await projectsApi.remove(id);
      if (editing?._id === id) setEditing(null);
      await reload();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="page">
      <header className="page-intro">
        <p className="kicker">Projects</p>
        <h1>My Projects</h1>
        {isSignedIn && <p className="lede">My projects, with my role and the outcome of each.</p>}
      </header>

      {!isSignedIn && <SignInPrompt what="projects" />}

      {isSignedIn && (
        <>
          {error && (
            <p className="field-error" role="alert">
              {error}
            </p>
          )}
          {loading && projects.length === 0 && <p>Loading projects...</p>}
          {!loading && !error && projects.length === 0 && <p>No projects yet.</p>}

          <div className="project-list">
            {projects.map((project, index) => (
              <article
                className="project-card"
                key={project._id}
                style={project.image ? undefined : { gridTemplateColumns: "1fr" }}
              >
                {/* Only the first project image is on screen at the start, the rest load on scroll */}
                {project.image && (
                  <img
                    src={project.image}
                    alt={project.imageAlt || ""}
                    loading={index === 0 ? "eager" : "lazy"}
                    decoding="async"
                  />
                )}
                <div className="project-copy">
                  {project.kind && <p className="kicker">{project.kind}</p>}
                  <h2>{project.title}</h2>
                  {project.tools?.length > 0 && (
                    <ul className="skill-list">
                      {project.tools.map((tool) => (
                        <li key={tool}>{tool}</li>
                      ))}
                    </ul>
                  )}
                  {project.role && (
                    <>
                      <h3>My role</h3>
                      <p>{project.role}</p>
                    </>
                  )}
                  {(project.outcome || project.description) && (
                    <>
                      <h3>Outcome</h3>
                      <p>{project.outcome || project.description}</p>
                    </>
                  )}
                  {project.href && (
                    <p>
                      <a href={project.href} target="_blank" rel="noreferrer">
                        View live
                      </a>
                    </p>
                  )}
                  {isAdmin && (
                    <AdminActions
                      onEdit={() => startEdit(project)}
                      onDelete={() => deleteProject(project._id)}
                    />
                  )}
                </div>
              </article>
            ))}
          </div>

          {isAdmin && (
            <RecordForm
              id="project-form"
              heading={editing ? `Edit "${editing.title}"` : "Add a project"}
              fields={projectFields}
              record={editing}
              onSave={saveProject}
              onCancel={editing ? () => setEditing(null) : null}
              saveLabel={editing ? "Save project" : "Add project"}
            />
          )}
        </>
      )}
    </div>
  );
}
