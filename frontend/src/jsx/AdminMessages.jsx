import { useEffect, useMemo, useState } from "react";
import axios from "axios";
import "../css/AdminMessages.css";
import logo from "../assets/logo.png";
import { Link } from "react-router-dom";

const API = "http://127.0.0.1:5000";
const ADMIN_KEY = "dev-admin"; // dev only
const SIMPLE_EMAIL_MODE = true; // mailto direct

export default function AdminMessages() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState(null);

  // THEME -------------------------------------------------------------
  const [theme, setTheme] = useState(
    () => localStorage.getItem("theme") || "auto"
  );
  const applyTheme = (t) => {
    // Dark-mode
    const root = document.documentElement;
    if (t === "auto") {
      root.removeAttribute("data-theme"); // laisse faire prefers-color-scheme
    } else {
      root.setAttribute("data-theme", t); // "light" | "dark"
    }
  };
  useEffect(() => {
    applyTheme(theme);
    localStorage.setItem("theme", theme);
  }, [theme]);
  const cycleTheme = () =>
    setTheme((t) => (t === "auto" ? "dark" : t === "dark" ? "light" : "auto"));
  const themeLabel = theme === "auto" ? "A" : theme === "dark" ? "🌙" : "☀️";

  // UI state ----------------------------------------------------------
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(8);
  const [replyOpen, setReplyOpen] = useState(null);
  const [replyData, setReplyData] = useState({ subject: "", message: "" });
  const [previewItem, setPreviewItem] = useState(null);

  const headers = { "X-Admin-Key": ADMIN_KEY };

  const load = async () => {
    try {
      setLoading(true);
      const { data } = await axios.get(`${API}/api/admin/contact-messages`, {
        headers,
        withCredentials: true,
      });
      setRows(data);
      setErr(null);
    } catch (e) {
      setErr(e?.response?.data?.error || "Chargement impossible.");
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    load();
  }, []);

  const setStatus = async (id, status) => {
    try {
      await axios.patch(
        `${API}/api/admin/contact-messages/${id}`,
        { status },
        { headers }
      );
      setRows((rs) => rs.map((r) => (r.id === id ? { ...r, status } : r)));
    } catch (e) {
      alert(e?.response?.data?.error || "Mise à jour impossible.");
    }
  };

  const initials = (name = "") =>
    name
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((p) => p[0]?.toUpperCase())
      .join("") || "?";
  const formatDate = (iso) => (iso ? new Date(iso).toLocaleString() : "");

  const openMailClient = ({ to, subject, body }) => {
    const url = `mailto:${encodeURIComponent(to)}?subject=${encodeURIComponent(
      subject || ""
    )}&body=${encodeURIComponent(body || "")}`;
    window.location.href = url;
  };

  const sendReply = async (item) => {
    const subject = replyData.subject?.trim() || `Re: ${item.sujet}`;
    const body = (replyData.message || "").trim();

    if (SIMPLE_EMAIL_MODE) {
      if (!body && !window.confirm("Le corps du message est vide. Continuer ?"))
        return;
      try {
        await setStatus(item.id, "traite");
      } catch {}
      openMailClient({ to: item.email, subject, body });
      setReplyOpen(null);
      setReplyData({ subject: "", message: "" });
      return;
    }

    try {
      await axios.post(
        `${API}/api/admin/contact-messages/${item.id}/reply`,
        { subject, message: body },
        { headers }
      );
      setReplyOpen(null);
      setReplyData({ subject: "", message: "" });
      load();
    } catch (e) {
      alert(
        (e?.response?.data?.error || "Envoi impossible via serveur.") +
          "\n\nOuverture du client e-mail local."
      );
      openMailClient({ to: item.email, subject, body });
    }
  };

  // Filtrage + pagination ---------------------------------------------
  const filtered = useMemo(() => {
    let data = [...rows];
    if (statusFilter !== "all")
      data = data.filter((r) => (r.status || "nouveau") === statusFilter);
    if (search.trim()) {
      const q = search.toLowerCase();
      data = data.filter(
        (r) =>
          r.nom?.toLowerCase().includes(q) ||
          r.email?.toLowerCase().includes(q) ||
          r.sujet?.toLowerCase().includes(q) ||
          r.message?.toLowerCase().includes(q)
      );
    }
    return data;
  }, [rows, search, statusFilter]);

  const total = filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const currentPage = Math.min(page, totalPages);
  const start = (currentPage - 1) * pageSize;
  const pageRows = filtered.slice(start, start + pageSize);
  useEffect(() => {
    setPage(1);
  }, [search, statusFilter, pageSize]);

  return (
    <div className="adm-wrap container">
      <div className="adm-header card-soft">
        <div>
          {/* <h1>Messages de contact <span className="brand-dot">admin</span></h1> */}
          <div className="header-title">
            <img src={logo} alt="CasaMode Logo" className="page-logo" />
            <h1>
              Messages de contact <span className="brand-dot">admin</span>
            </h1>
          </div>

          <p className="muted">Clair/sombre auto, réponses en un clic.</p>
        
        </div>
        <div className="hdr-actions">
          <button
            className="btn btn-lite"
            onClick={cycleTheme}
            title="Changer le thème"
          >
            {themeLabel}
          </button>
          <button className="btn btn-refresh" onClick={load} title="Rafraîchir">
            ↻
          </button>
          <Link className="btn btn-outline-primary" to="/admin/dashboard">← Retour Tableau de bord</Link>
        </div>
      </div>

      <div className="adm-toolbar card-soft">
        <div className="toolbar-left">
          <div className="searchbox">
            <input
              placeholder="Rechercher (nom, e-mail, objet, message)…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <span className="search-ico">⌕</span>
          </div>
          <div className="filter">
            <label>Statut</label>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="all">Tous</option>
              <option value="nouveau">Nouveaux</option>
              <option value="lu">Lu</option>
              <option value="traite">Traité</option>
            </select>
          </div>
        </div>
        <div className="toolbar-right">
          <label>Par page</label>
          <select
            value={pageSize}
            onChange={(e) => setPageSize(+e.target.value)}
          >
            <option>5</option>
            <option>8</option>
            <option>12</option>
            <option>20</option>
          </select>
        </div>
      </div>

      <div className="table-card card-soft">
        {loading && <div className="empty">Chargement…</div>}
        {err && !loading && <div className="alert-err">{err}</div>}

        {!loading && !err && (
          <>
            <div className="table-responsive-pro">
              <table className="adm-table">
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Contact</th>
                    <th>Objet</th>
                    <th>Message</th>
                    <th>Statut</th>
                    <th className="col-actions">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {pageRows.map((r) => (
                    <tr key={r.id} className="row-item">
                      <td className="col-date">
                        <div className="date">{formatDate(r.created_at)}</div>
                      </td>

                      <td className="col-contact">
                        <div className="avatar">{initials(r.nom)}</div>
                        <div className="cinfo">
                          <div className="cname">{r.nom}</div>
                          <a className="cmail" href={`mailto:${r.email}`}>
                            {r.email}
                          </a>
                        </div>
                      </td>

                      <td className="col-objet">
                        <span
                          className={`pill pill-${(
                            r.sujet || "Autre"
                          ).toLowerCase()}`}
                        >
                          {r.sujet}
                        </span>
                      </td>

                      <td className="col-message">
                        <div className="msg-trunc" title={r.message}>
                          {r.message}
                        </div>
                        <button
                          className="link"
                          onClick={() => setPreviewItem(r)}
                        >
                          Voir
                        </button>
                      </td>

                      <td className="col-status">
                        <span
                          className={
                            "status " +
                            ((r.status === "traite" && "ok") ||
                              (r.status === "lu" && "info") ||
                              "new")
                          }
                        >
                          {r.status || "nouveau"}
                        </span>
                      </td>

                      <td className="col-actions">
                        <div className="act-row">
                          <button
                            className="btn btn-lite"
                            onClick={() => setStatus(r.id, "lu")}
                          >
                            Marquer lu
                          </button>
                          <button
                            className="btn btn-ok"
                            onClick={() => setStatus(r.id, "traite")}
                          >
                            Traité
                          </button>
                          <button
                            className="btn btn-outline"
                            onClick={() => {
                              setReplyOpen(replyOpen === r.id ? null : r.id);
                              setReplyData((d) => ({
                                ...d,
                                subject: `Re: ${r.sujet}`,
                              }));
                            }}
                          >
                            Répondre à l’e-mail
                          </button>
                        </div>

                        {replyOpen === r.id && (
                          <div className="reply card-soft">
                            <div className="row">
                              <label>Sujet</label>
                              <input
                                value={replyData.subject}
                                onChange={(e) =>
                                  setReplyData({
                                    ...replyData,
                                    subject: e.target.value,
                                  })
                                }
                              />
                            </div>
                            <div className="row">
                              <label>Message</label>
                              <textarea
                                rows={4}
                                value={replyData.message}
                                onChange={(e) =>
                                  setReplyData({
                                    ...replyData,
                                    message: e.target.value,
                                  })
                                }
                              />
                            </div>
                            <div className="row actions">
                              <button
                                className="btn btn-primary"
                                onClick={() => sendReply(r)}
                              >
                                {SIMPLE_EMAIL_MODE ? "Envoyer" : "Envoyer"}
                              </button>
                              <button
                                className="btn btn-link"
                                onClick={() => setReplyOpen(null)}
                              >
                                Annuler
                              </button>
                            </div>
                          </div>
                        )}
                      </td>
                    </tr>
                  ))}
                  {pageRows.length === 0 && (
                    <tr>
                      <td colSpan={6}>
                        <div className="empty">Aucun message.</div>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            <div className="pager">
              <button
                className="btn btn-lite"
                disabled={currentPage === 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
              >
                ← Précédent
              </button>
              <div className="pg-info">
                Page {currentPage} / {totalPages} • {total} résultat(s)
              </div>
              <button
                className="btn btn-lite"
                disabled={currentPage === totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              >
                Suivant →
              </button>
            </div>
          </>
        )}
      </div>

      {previewItem && (
        <div className="modal-backdrop" onClick={() => setPreviewItem(null)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div>
                <div className="modal-title">{previewItem.sujet}</div>
                <div className="modal-sub">
                  {previewItem.nom} •{" "}
                  <a href={`mailto:${previewItem.email}`}>
                    {previewItem.email}
                  </a>{" "}
                  • {formatDate(previewItem.created_at)}
                </div>
              </div>
              <button
                className="btn btn-lite"
                onClick={() => setPreviewItem(null)}
              >
                ✕
              </button>
            </div>
            <div className="modal-body">
              <pre className="msg-full">{previewItem.message}</pre>
            </div>
            <div className="modal-footer">
              <button
                className="btn btn-outline"
                onClick={() =>
                  openMailClient({
                    to: previewItem.email,
                    subject: `Re: ${previewItem.sujet}`,
                    body: `Bonjour ${previewItem.nom},\n\n`,
                  })
                }
              >
                Répondre
              </button>
              <button
                className="btn btn-ok"
                onClick={() => {
                  setStatus(previewItem.id, "traite");
                  setPreviewItem(null);
                }}
              >
                Marquer traité
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
