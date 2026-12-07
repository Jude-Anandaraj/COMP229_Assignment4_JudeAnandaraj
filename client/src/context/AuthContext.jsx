import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import * as api from "../api.js";

/*
 * Keeps the signed in user in React state so every page knows
 * who is signed in and whether they are the admin.
 */
const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [auth, setAuth] = useState(() => api.readStoredAuth());

  const signin = useCallback(async (email, password) => {
    const result = await api.signin({ email, password });
    const nextAuth = { token: result.token, user: result.user };
    api.storeAuth(nextAuth);
    setAuth(nextAuth);
    return result.user;
  }, []);

  const signout = useCallback(async () => {
    api.storeAuth(null);
    setAuth(null);
    try {
      await api.signout();
    } catch {
      // The local sign out already happened, the cookie will expire anyway
    }
  }, []);

  // If the token expires, sign out on this side too
  useEffect(() => {
    api.setUnauthorizedHandler(() => {
      api.storeAuth(null);
      setAuth(null);
    });
  }, []);

  const value = useMemo(
    () => ({
      user: auth?.user || null,
      isSignedIn: Boolean(auth?.token),
      isAdmin: auth?.user?.role === "admin",
      signin,
      signout,
    }),
    [auth, signin, signout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
