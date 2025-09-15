
import axios from "axios";

// Base API: en DEV => proxy CRA (""), en PROD => REACT_APP_API_URL
export const API_BASE =
  process.env.NODE_ENV === "development"
    ? ""
    : (process.env.REACT_APP_API_URL || "").replace(/\/+$/, "");

// fetch “sûr” (évite l’erreur <!DOCTYPE … is not valid JSON)
export async function jfetch(path, opts = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    credentials: "include",
    ...opts,
  });
  const ct = res.headers.get("content-type") || "";
  const data = ct.includes("application/json") ? await res.json() : await res.text();
  if (!res.ok) {
    const msg = typeof data === "string" ? data.slice(0, 200) : data?.error || `HTTP ${res.status}`;
    throw new Error(msg);
  }
  return data;
}

// Option axios (utile dans ProductModal qui utilise déjà axios)
export const api = axios.create({
  baseURL: API_BASE,
  withCredentials: true,
});
