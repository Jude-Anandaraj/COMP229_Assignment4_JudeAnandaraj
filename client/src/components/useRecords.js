import { useCallback, useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext.jsx";

/*
 * Loads one collection (projects or qualifications) from the API and
 * keeps it in React state. Only loads when someone is signed in.
 */
export default function useRecords(api) {
  const { isSignedIn } = useAuth();
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const reload = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      setRecords(await api.list());
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [api]);

  useEffect(() => {
    if (isSignedIn) {
      reload();
    } else {
      setRecords([]);
    }
  }, [isSignedIn, reload]);

  return { records, loading, error, setError, reload };
}
