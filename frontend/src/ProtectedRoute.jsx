import React, { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";

const API = process.env.REACT_APP_API_URL;

export default function ProtectedRoute({ children }) {
  const [state, setState] = useState({ loading: true, ok: false });

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const res = await fetch(`${API}/auth/me`, { credentials: "include" });
        const data = await res.json();
        if (!alive) return;
        setState({ loading: false, ok: data.ok && data.role === "admin" });
      } catch {
        if (alive) setState({ loading: false, ok: false });
      }
    })();
    return () => { alive = false; };
  }, []);

  if (state.loading) return <div className="container py-4">Vérification…</div>;
  if (!state.ok) return <Navigate to="/admin/login" replace />;
  return children;
}
