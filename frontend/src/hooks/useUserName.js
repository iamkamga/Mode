// useUserInfo.js
import { useState, useEffect } from "react";

export function useUserName() {
  const [prenom, setPrenom] = useState(null);
  const [loading, setLoading] = useState(true);
  const API = process.env.REACT_APP_API_URL;

  useEffect(() => {
    fetch(`${API}/auth/me`, { credentials: "include", cache: "no-store" })
      .then((r) => r.json())
      .then((d) => {
        if (d?.ok && d.prenom) {
          setPrenom(d.prenom);
        } else {
          setPrenom(null);
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return { prenom, loading };
}
