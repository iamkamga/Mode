// src/ProtectedRoute.jsx
import React, { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
// const API = process.env.REACT_APP_API_URL;                 // ← on n'utilise plus cette variable en dev
import { jfetch } from "./api";                           // ← utilise l'utilitaire centralisé (proxy + cookies)

export default function ProtectedRoute({ children }) {
  const [state, setState] = useState({ loading: true, ok: false });

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        // const res = await fetch(`${API}/auth/me`, { credentials: "include" });
        // const data = await res.json();
        const data = await jfetch("/auth/me");                 // ← URL relative (proxy CRA) + credentials inclus
        if (!alive) return;
        setState({ loading: false, ok: !!(data?.ok && data?.role === "admin") });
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
