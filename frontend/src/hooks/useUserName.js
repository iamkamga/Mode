// useUserInfo.js
import { useState, useEffect } from "react";

export function useUserName() {
  const [prenom, setPrenom] = useState(null);

  useEffect(() => {
    const p = localStorage.getItem("prenom");
    if (p) setPrenom(p);
  }, []);

  return { prenom };
}
