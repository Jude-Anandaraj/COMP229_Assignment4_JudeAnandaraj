import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

/*
 * Wraps a page that needs a signed in user.
 * Not signed in -> go to the sign in page, then come back here.
 */
export default function ProtectedRoute({ children }) {
  const { isSignedIn } = useAuth();
  const location = useLocation();
  if (!isSignedIn) {
    return <Navigate to="/signin" replace state={{ from: location.pathname }} />;
  }
  return children;
}
