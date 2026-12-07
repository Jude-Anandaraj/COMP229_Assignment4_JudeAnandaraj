import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import AuthLayout from "../components/AuthLayout.jsx";
import FormField from "../components/FormField.jsx";
import PasswordField from "../components/PasswordField.jsx";
import { useAuth } from "../context/AuthContext.jsx";

/*
 * Sign in form. The values live in React state, the form calls
 * POST /auth/signin and keeps the returned JWT token in AuthContext.
 */
export default function Signin() {
  const { signin } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [formValues, setFormValues] = useState({
    email: location.state?.email || "",
    password: "",
  });
  const [fieldErrors, setFieldErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [sending, setSending] = useState(false);

  useEffect(() => {
    document.title = "Sign in | Jude Anandaraj";
  }, []);

  function updateField(event) {
    const { name, value } = event.target;
    setFormValues((current) => ({ ...current, [name]: value }));
  }

  async function submitSignin(event) {
    event.preventDefault();
    const nextErrors = {};
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formValues.email.trim())) {
      nextErrors.email = "Enter an email address like name@example.com.";
    }
    if (!formValues.password) {
      nextErrors.password = "Enter your password.";
    }
    setFieldErrors(nextErrors);
    setServerError("");
    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    setSending(true);
    try {
      await signin(formValues.email.trim(), formValues.password);
      navigate(location.state?.from || "/", { replace: true });
    } catch (error) {
      setServerError(error.message);
      setSending(false);
    }
  }

  return (
    <AuthLayout
      kicker="Welcome back"
      title="Sign in"
      intro="Sign in to see the project, education, and message records."
      footer={
        <>
          New here? <Link to="/signup">Create an account</Link>
        </>
      }
    >
      {location.state?.signedUp && (
        <p className="auth-alert auth-alert-ok" role="status">
          Account created. Sign in with your email and password.
        </p>
      )}
      {serverError && (
        <p className="auth-alert" role="alert">
          {serverError}
        </p>
      )}

      <form className="auth-form" onSubmit={submitSignin} noValidate>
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
          autoComplete="current-password"
          placeholder="Your password"
          value={formValues.password}
          onChange={updateField}
          error={fieldErrors.password}
        />
        <button className="button auth-submit" type="submit" disabled={sending}>
          {sending ? <span className="auth-spinner" aria-hidden="true" /> : null}
          {sending ? "Signing in" : "Sign in"}
        </button>
      </form>
    </AuthLayout>
  );
}
