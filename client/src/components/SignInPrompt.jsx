import { Link, useLocation } from "react-router-dom";

// Shown instead of the database content when nobody is signed in
export default function SignInPrompt({ what }) {
  const location = useLocation();
  return (
    <div>
      <p className="lede">Sign in to see my {what}.</p>
      <div className="hero-actions">
        <Link className="button" to="/signin" state={{ from: location.pathname }}>
          Sign in
        </Link>
        <Link className="button button-ghost" to="/signup">
          Sign up
        </Link>
      </div>
    </div>
  );
}
