import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import AuthLayout from "../components/AuthLayout.jsx";
import FormField from "../components/FormField.jsx";
import PasswordField from "../components/PasswordField.jsx";
import * as api from "../api.js";

const emptyForm = { name: "", email: "", password: "", confirmPassword: "" };

// Same rules as the backend user model
function validateSignup(formValues) {
  const fieldErrors = {};
  if (!formValues.name.trim()) {
    fieldErrors.name = "Enter your name.";
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formValues.email.trim())) {
    fieldErrors.email = "Enter an email address like name@example.com.";
  }
  if (formValues.password.length < 6) {
    fieldErrors.password = "Password must be at least 6 characters.";
  }
  if (formValues.confirmPassword !== formValues.password) {
    fieldErrors.confirmPassword = "The passwords do not match.";
  }
  return fieldErrors;
}

/*
 * Sign up form. New accounts always get the "user" role (read only).
 * It calls POST /api/users and then sends the user to the sign in page.
 */
export default function Signup() {
  const navigate = useNavigate();
  const [formValues, setFormValues] = useState(emptyForm);
  const [fieldErrors, setFieldErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [sending, setSending] = useState(false);

  useEffect(() => {
    document.title = "Sign up | Jude Anandaraj";
  }, []);

  function updateField(event) {
    const { name, value } = event.target;
    setFormValues((current) => ({ ...current, [name]: value }));
  }

  async function submitSignup(event) {
    event.preventDefault();
    const nextErrors = validateSignup(formValues);
    setFieldErrors(nextErrors);
    setServerError("");
    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    setSending(true);
    try {
      const email = formValues.email.trim();
      await api.signup({
        name: formValues.name.trim(),
        email,
        password: formValues.password,
      });
      navigate("/signin", { state: { email, signedUp: true } });
    } catch (error) {
      setServerError(error.message);
      setSending(false);
    }
  }

  return (
    <AuthLayout
      kicker="Join the studio"
      title="Create account"
      intro="New accounts can read the project, education, and message records."
      footer={
        <>
          Already have an account? <Link to="/signin">Sign in</Link>
        </>
      }
    >
      {serverError && (
        <p className="auth-alert" role="alert">
          {serverError}
        </p>
      )}

      <form className="auth-form" onSubmit={submitSignup} noValidate>
        <FormField
          id="name"
          label="Full name"
          autoComplete="name"
          placeholder="Your name"
          value={formValues.name}
          onChange={updateField}
          error={fieldErrors.name}
        />
        <FormField
          id="email"
          label="Email address"
          type="email"
          autoComplete="email"
          placeholder="name@example.com"
          value={formValues.email}
          onChange={updateField}
          error={fieldErrors.email}
        />
        <PasswordField
          id="password"
          label="Password"
          autoComplete="new-password"
          placeholder="At least 6 characters"
          showStrength
          value={formValues.password}
          onChange={updateField}
          error={fieldErrors.password}
        />
        <PasswordField
          id="confirmPassword"
          label="Confirm password"
          autoComplete="new-password"
          placeholder="Type it again"
          value={formValues.confirmPassword}
          onChange={updateField}
          error={fieldErrors.confirmPassword}
        />
        <button className="button auth-submit" type="submit" disabled={sending}>
          {sending ? <span className="auth-spinner" aria-hidden="true" /> : null}
          {sending ? "Creating account" : "Create account"}
        </button>
      </form>
    </AuthLayout>
  );
}
