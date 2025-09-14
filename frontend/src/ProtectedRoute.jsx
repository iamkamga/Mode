import React, { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";

const API =
  (process.env.REACT_APP_API_URL && process.env.REACT_APP_API_URL.trim()) ||
  "http://localhost:5000";

export default function ProtectedRoute({ children, admin = false }) {
  const [state, setState] = useState({ loading: true, ok: false });

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const url = admin ? "/admin/auth/me" : "/auth/me"; // ← clé du problème
        const r = await fetch(`${API}${url}`, { credentials: "include" });
        const d = await r.json();
        if (!alive) return;
        setState({ loading: false, ok: !!d?.ok });
      } catch {
        if (alive) setState({ loading: false, ok: false });
      }
    })();
    return () => {
      alive = false;
    };
  }, [admin]);

  if (state.loading) return <div className="container py-4">Vérification…</div>;
  if (!state.ok)
    return <Navigate to={admin ? "/admin/login" : "/login"} replace />;
  return children;
}
