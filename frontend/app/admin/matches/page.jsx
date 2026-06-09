/*
 * Admin Matches Page
 * Displays all matches with ability to create, update, and delete matches.
 * Includes filtering by stage and status. Requires admin authentication.
 */

"use client";

import { useEffect, useState, useRef } from "react";
import { useRouter } from "next/navigation";
import {
  fetchMatches,
  getToken,
  getUser,
  createMatch,
  updateMatch,
  deleteMatch,
} from "@/lib/api";

/* Tournament stage options */
const STAGE_OPTIONS = [
  "All Stages",
  "Group Stage",
  "Round of 32",
  "Round of 16",
  "Quarter final",
  "Semi Final",
  "Third Place",
  "Final",
];

const EMPTY_FORM = {
  homeTeam: "",
  homeTeamFlag: "",
  awayTeam: "",
  awayTeamFlag: "",
  matchDate: "",
  venue: "",
  city: "",
  group: "",
  stage: "Group Stage",
  status: "Not Started",
  homeScore: "",
  awayScore: "",
};

// Human-readable labels for validation messages
const FIELD_LABELS = {
  homeTeam: "Home Team",
  homeTeamFlag: "Home Team Flag URL",
  awayTeam: "Away Team",
  awayTeamFlag: "Away Team Flag URL",
  matchDate: "Match Date & Time",
  venue: "Venue",
  city: "City",
  group: "Group",
  stage: "Stage",
};

// Fields that must be filled before submitting
const REQUIRED_FIELDS = [
  "homeTeam",
  "homeTeamFlag",
  "awayTeam",
  "awayTeamFlag",
  "matchDate",
  "venue",
  "city",
];

const PAGE_SIZE = 10;

// ─── Validation ──────────────────────────────────────────────────────────────

function validateForm(form) {
  const errors = {};
  for (const key of REQUIRED_FIELDS) {
    if (!form[key] || !form[key].toString().trim()) {
      errors[key] = `${FIELD_LABELS[key]} is required.`;
    }
  }
  if (form.stage === "Group Stage" && (!form.group || !form.group.trim())) {
    errors.group = "Group is required for Group Stage matches.";
  }
  if (form.status === "Live" || form.status === "Finished") {
    if (form.homeScore !== "" && isNaN(Number(form.homeScore))) {
      errors.homeScore = "Home Score must be a valid number.";
    }
    if (form.awayScore !== "" && isNaN(Number(form.awayScore))) {
      errors.awayScore = "Away Score must be a valid number.";
    }
  }
  return errors;
}

// ─── Small helpers ───────────────────────────────────────────────────────────

// Render a team flag — URL image or emoji fallback
function renderFlag(flag) {
  if (!flag) return <span className="text-xl">🏳️</span>;
  if (flag.startsWith("http") || flag.startsWith("//")) {
    return (
      <img
        src={flag}
        alt="flag"
        className="w-7 h-5 object-cover rounded-sm flex-shrink-0"
      />
    );
  }
  return <span className="text-xl leading-none flex-shrink-0">{flag}</span>;
}

// Coloured status badge used in each match row
function StatusBadge({ status }) {
  const styles = {
    "Not Started": "text-sky-400 bg-sky-500/10 border-sky-500/25",
    Live: "text-emerald-400 bg-emerald-500/10 border-emerald-500/25",
    Finished: "text-gray-500 bg-white/5 border-white/10",
  };
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[10px] font-bold uppercase tracking-widest whitespace-nowrap ${styles[status] || "text-gray-400 bg-white/5 border-white/10"}`}
    >
      {status === "Live" && (
        <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
      )}
      {status}
    </span>
  );
}

// Auto-dismissing toast — success (green) or error (red)
function Toast({ toast }) {
  if (!toast) return null;
  const isErr = toast.type === "error";
  return (
    <div
      className={`fixed top-5 right-5 z-[200] flex items-start gap-3 rounded-2xl border px-5 py-4 shadow-2xl max-w-xs w-full animate-in slide-in-from-top-2 duration-200 ${isErr ? "bg-[#160808] border-red-500/30 text-red-300" : "bg-[#071410] border-emerald-500/30 text-emerald-300"}`}
    >
      <span className="mt-0.5 text-base flex-shrink-0">
        {isErr ? "⚠" : "✓"}
      </span>
      <span className="text-sm font-medium leading-snug">{toast.text}</span>
    </div>
  );
}

// Delete confirmation modal with full dark backdrop
function DeleteConfirm({ match, onConfirm, onCancel, submitting }) {
  if (!match) return null;
  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/90 backdrop-blur-sm px-4">
      <div className="w-full max-w-sm rounded-2xl border border-white/10 bg-[#0f1525] p-7 shadow-2xl">
        {/* Title */}
        <div className="mb-5">
          <p className="text-[10px] text-gray-500 uppercase tracking-widest mb-1">
            Confirm Delete
          </p>
          <h2 className="text-lg font-bold text-white">Remove this match?</h2>
        </div>
        {/* Match preview */}
        <div className="rounded-xl bg-white/4 border border-white/8 p-4 mb-4">
          <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2">
            <div className="flex items-center gap-2 justify-end">
              <span className="text-sm font-semibold text-right leading-tight">
                {match.homeTeam}
              </span>
              {renderFlag(match.homeTeamFlag)}
            </div>
            <span className="text-[11px] font-bold text-gray-600 px-1">VS</span>
            <div className="flex items-center gap-2 justify-start">
              {renderFlag(match.awayTeamFlag)}
              <span className="text-sm font-semibold text-left leading-tight">
                {match.awayTeam}
              </span>
            </div>
          </div>
          <p className="mt-2.5 text-center text-[11px] text-gray-500">
            {new Date(match.matchDate).toLocaleString(undefined, {
              day: "numeric",
              month: "short",
              year: "numeric",
              hour: "2-digit",
              minute: "2-digit",
            })}
          </p>
        </div>
        <p className="text-[11px] text-gray-500 mb-5 text-center leading-relaxed">
          This action cannot be undone. All user predictions for this match may
          be affected.
        </p>
        {/* Actions */}
        <div className="flex gap-3">
          <button
            onClick={onCancel}
            className="flex-1 rounded-xl border border-white/10 bg-white/3 px-4 py-3 text-sm font-semibold text-gray-300 hover:bg-white/8 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            disabled={submitting}
            className="flex-1 rounded-xl bg-red-600 hover:bg-red-500 px-4 py-3 text-sm font-bold text-white transition-colors disabled:opacity-40"
          >
            {submitting ? "Deleting…" : "Delete Match"}
          </button>
        </div>
      </div>
    </div>
  );
}

// Labelled form field wrapper — shows red label + error text when invalid
function Field({ label, error, hint, children }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label
        className={`text-xs font-semibold tracking-wide ${error ? "text-red-400" : "text-gray-400"}`}
      >
        {label}
      </label>
      {children}
      {hint && !error && (
        <p className="text-[11px] text-gray-600 leading-snug">{hint}</p>
      )}
      {error && (
        <p className="text-[11px] text-red-400 leading-snug">{error}</p>
      )}
    </div>
  );
}

// Section header used inside the modal to separate logical groups
function SectionHeader({ title, subtitle }) {
  return (
    <div className="flex items-center gap-3 mb-4">
      <div className="flex-1 h-px bg-white/6" />
      <div className="text-center">
        <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-gray-500">
          {title}
        </p>
        {subtitle && (
          <p className="text-[10px] text-gray-600 mt-0.5">{subtitle}</p>
        )}
      </div>
      <div className="flex-1 h-px bg-white/6" />
    </div>
  );
}

// ─── Main component ───────────────────────────────────────────────────────────

export default function AdminMatches() {
  const router = useRouter();

  // Match list state
  const [matches, setMatches] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedStage, setSelectedStage] = useState("All Stages");
  const [page, setPage] = useState(1);

  // Modal state
  const [showModal, setShowModal] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [originalForm, setOriginalForm] = useState(null);
  const [fieldErrors, setFieldErrors] = useState({});
  const [modalError, setModalError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Delete state
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deletingId, setDeletingId] = useState(false);

  // Toast state
  const [toast, setToast] = useState(null);
  const toastTimer = useRef(null);

  // Show a toast and auto-dismiss after 3 s
  const showToast = (text, type = "success") => {
    if (toastTimer.current) clearTimeout(toastTimer.current);
    setToast({ text, type });
    toastTimer.current = setTimeout(() => setToast(null), 3000);
  };

  // Auth guard + initial data load
  useEffect(() => {
    const token = getToken();
    const user = getUser();
    if (!token || !user || user.role !== "Admin") {
      router.push("/login");
      return;
    }
    (async () => {
      try {
        setLoading(true);
        const data = await fetchMatches();
        setMatches(data.data || []);
        setFiltered(data.data || []);
      } catch (err) {
        showToast(err.message || "Unable to load matches.", "error");
      } finally {
        setLoading(false);
      }
    })();
  }, [router]);

  // Apply stage filter and reset to page 1
  const applyFilter = (stage, list) => {
    setSelectedStage(stage);
    setPage(1);
    setFiltered(
      stage === "All Stages" ? list : list.filter((m) => m.stage === stage),
    );
  };

  // Pagination slice
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  // Update a single form field and clear its error
  const setField = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (fieldErrors[key])
      setFieldErrors((prev) => {
        const n = { ...prev };
        delete n[key];
        return n;
      });
    if (modalError) setModalError("");
  };

  // Open create modal with blank form
  const openCreate = () => {
    setForm(EMPTY_FORM);
    setOriginalForm(null);
    setFieldErrors({});
    setModalError("");
    setIsEditing(false);
    setEditingId(null);
    setShowModal(true);
  };

  // Open edit modal pre-filled with match data
  const openEdit = (match) => {
    const dt = match.matchDate ? new Date(match.matchDate) : null;
    let localDT = "";
    if (dt) {
      const t = new Date(dt.getTime() - dt.getTimezoneOffset() * 60000);
      localDT = t.toISOString().slice(0, 16);
    }
    const f = {
      homeTeam: match.homeTeam || "",
      homeTeamFlag: match.homeTeamFlag || "",
      awayTeam: match.awayTeam || "",
      awayTeamFlag: match.awayTeamFlag || "",
      matchDate: localDT,
      venue: match.venue || "",
      city: match.city || "",
      group: match.stage === "Group Stage" ? match.group || "" : "",
      stage: match.stage || "Group Stage",
      status: match.status || "Not Started",
      homeScore:
        match.homeScore !== null && match.homeScore !== undefined
          ? match.homeScore
          : "",
      awayScore:
        match.awayScore !== null && match.awayScore !== undefined
          ? match.awayScore
          : "",
    };
    setForm(f);
    setOriginalForm(f);
    setFieldErrors({});
    setModalError("");
    setEditingId(match._id);
    setIsEditing(true);
    setShowModal(true);
  };

  // Reset and close the modal
  const closeModal = () => {
    setShowModal(false);
    setIsEditing(false);
    setEditingId(null);
    setForm(EMPTY_FORM);
    setOriginalForm(null);
    setFieldErrors({});
    setModalError("");
  };

  // Validate then create or update a match
  const handleSubmit = async () => {
    // Silently close if nothing changed on edit
    if (isEditing && originalForm) {
      const unchanged = Object.keys(originalForm).every(
        (k) => (form[k] ?? "") === (originalForm[k] ?? ""),
      );
      if (unchanged) {
        closeModal();
        return;
      }
    }
    // Run client-side validation first
    const errors = validateForm(form);
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    try {
      setSubmitting(true);
      setModalError("");
      const payload = { ...form };
      if (payload.matchDate)
        payload.matchDate = new Date(payload.matchDate).toISOString();
      // Clear scores for not-started matches; convert to numbers otherwise
      if (payload.status === "Not Started") {
        payload.homeScore = null;
        payload.awayScore = null;
      } else {
        payload.homeScore =
          payload.homeScore === "" ? 0 : Number(payload.homeScore);
        payload.awayScore =
          payload.awayScore === "" ? 0 : Number(payload.awayScore);
      }

      if (isEditing && editingId) {
        await updateMatch(editingId, payload);
        showToast("Match updated successfully.");
      } else {
        await createMatch(payload);
        showToast("Match created successfully.");
      }
      const data = await fetchMatches();
      const list = data.data || [];
      setMatches(list);
      applyFilter(selectedStage, list);
      closeModal();
    } catch (err) {
      // Keep backdrop dark — show error inside modal, not as toast
      setModalError(
        err.message ||
          (isEditing
            ? "Failed to update match. Please try again."
            : "Failed to create match. Please try again."),
      );
    } finally {
      setSubmitting(false);
    }
  };

  // Delete the targeted match and refresh the list
  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      setDeletingId(true);
      await deleteMatch(deleteTarget._id);
      const data = await fetchMatches();
      const list = data.data || [];
      setMatches(list);
      applyFilter(selectedStage, list);
      showToast("Match deleted.");
    } catch (err) {
      showToast(err.message || "Failed to delete match.", "error");
    } finally {
      setDeletingId(false);
      setDeleteTarget(null);
    }
  };

  // Base Tailwind classes for all form inputs — red border when field has an error
  const inputCls = (key) =>
    `w-full rounded-xl border px-3.5 py-2.5 text-sm text-white placeholder-gray-600 bg-[#0a0e1c] focus:outline-none transition-colors focus:bg-[#0d1124] ${
      fieldErrors[key]
        ? "border-red-500/50 focus:border-red-400/70"
        : "border-white/8 focus:border-indigo-500/40"
    }`;

  // ─── Render ─────────────────────────────────────────────────────────────────

  return (
    <>
      {/* Global toast notification */}
      <Toast toast={toast} />

      <div className="space-y-8">
        {/* ── Page header ── */}
        <section className="space-y-1.5">
          <p className="text-[10px] font-bold uppercase tracking-[0.35em] text-emerald-400">
            Admin · Matches
          </p>
          <h1 className="text-3xl font-black tracking-tight text-white">
            Manage Match Schedule
          </h1>
          <p className="text-sm text-gray-500 max-w-xl leading-relaxed">
            Review upcoming fixtures, update scores, and manage the full match
            schedule.
          </p>
        </section>

        {/* ── Toolbar: stage filter + add button ── */}
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <div className="flex items-center gap-3">
            <span className="text-[10px] font-bold uppercase tracking-widest text-gray-500">
              Stage
            </span>
            <select
              value={selectedStage}
              onChange={(e) => applyFilter(e.target.value, matches)}
              className="rounded-xl border border-white/10 bg-[#111629] text-white text-sm px-3.5 py-2 focus:outline-none focus:border-white/20 transition-colors"
            >
              {STAGE_OPTIONS.map((s) => (
                <option key={s} value={s} className="bg-[#111629] text-white">
                  {s}
                </option>
              ))}
            </select>
            <span className="text-xs text-gray-600 tabular-nums">
              {filtered.length} matches
            </span>
          </div>
          <button
            onClick={openCreate}
            className="rounded-xl bg-emerald-500 hover:bg-emerald-400 px-5 py-2.5 text-sm font-bold text-black transition-colors shadow-[0_4px_20px_rgba(52,211,153,0.18)]"
          >
            + Add Match
          </button>
        </div>

        {/* ── Loading state ── */}
        {loading ? (
          <div className="flex items-center justify-center py-28 gap-4 text-gray-600">
            <div className="h-8 w-8 rounded-full border-2 border-white/15 border-t-white/60 animate-spin" />
            <span className="text-sm">Loading matches…</span>
          </div>
        ) : filtered.length === 0 ? (
          /* ── Empty state ── */
          <div className="rounded-2xl border border-white/6 bg-[#111629] p-16 text-center space-y-3">
            <div className="text-4xl">📋</div>
            <p className="text-base font-bold text-white">No matches found</p>
            <p className="text-sm text-gray-500">
              Try a different stage filter or add a new match.
            </p>
          </div>
        ) : (
          <>
            {/* ── Table column headers — identical grid to rows ── */}
            <div className="hidden md:grid grid-cols-[2fr_1fr_1fr_1fr_auto]">
              <div className="px-5 py-2 text-[10px] font-bold uppercase tracking-widest text-gray-600">
                Match
              </div>
              <div className="px-5 py-2 text-[10px] font-bold uppercase tracking-widest text-gray-600">
                Stage / Group
              </div>
              <div className="px-5 py-2 text-[10px] font-bold uppercase tracking-widest text-gray-600">
                Venue
              </div>
              <div className="px-5 py-2 text-[10px] font-bold uppercase tracking-widest text-gray-600">
                Status
              </div>
              <div className="w-[120px]" />
            </div>

            {/* ── Match rows ── */}
            <div className="space-y-2">
              {paginated.map((match) => (
                <div
                  key={match._id}
                  className="rounded-2xl border border-white/6 bg-[#111629] hover:border-white/12 hover:bg-[#141a2e] transition-all duration-150"
                >
                  <div className="grid grid-cols-1 md:grid-cols-[2fr_1fr_1fr_1fr_auto] divide-y md:divide-y-0 md:divide-x divide-white/5 items-center">
                    {/* Match: balanced team names + date */}
                    <div className="px-5 py-4 flex flex-col gap-2.5">
                      <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2">
                        <div className="flex items-center gap-2 justify-end">
                          <span className="text-sm font-semibold text-right leading-tight text-white">
                            {match.homeTeam}
                          </span>
                          {renderFlag(match.homeTeamFlag)}
                        </div>
                        <span className="text-[10px] font-black text-gray-700 px-1.5">
                          VS
                        </span>
                        <div className="flex items-center gap-2 justify-start">
                          {renderFlag(match.awayTeamFlag)}
                          <span className="text-sm font-semibold text-left leading-tight text-white">
                            {match.awayTeam}
                          </span>
                        </div>
                      </div>
                      <p className="text-[11px] text-gray-500 text-center">
                        {new Date(match.matchDate).toLocaleDateString(
                          undefined,
                          { weekday: "short", day: "numeric", month: "short" },
                        )}
                        <span className="text-gray-600 mx-1">·</span>
                        <span className="text-gray-400 font-semibold">
                          {new Date(match.matchDate).toLocaleTimeString(
                            undefined,
                            { hour: "2-digit", minute: "2-digit" },
                          )}
                        </span>
                      </p>
                    </div>

                    {/* Stage + group */}
                    <div className="px-5 py-4 flex flex-col gap-1">
                      <span className="text-xs font-semibold text-white">
                        {match.stage || "—"}
                      </span>
                      {match.group && (
                        <span className="text-[11px] text-gray-500">
                          {match.group}
                        </span>
                      )}
                    </div>

                    {/* Venue + city */}
                    <div className="px-5 py-4 flex flex-col gap-1">
                      <span className="text-xs font-medium text-white">
                        {match.venue || "—"}
                      </span>
                      {match.city && (
                        <span className="text-[11px] text-gray-500">
                          {match.city}
                        </span>
                      )}
                    </div>

                    {/* Status badge */}
                    <div className="px-5 py-4">
                      <StatusBadge status={match.status} />
                    </div>

                    {/* Edit + Delete buttons */}
                    <div className="px-4 py-4 flex items-center gap-2 w-full md:w-[120px] justify-end">
                      <button
                        onClick={() => openEdit(match)}
                        className="rounded-lg bg-white/5 hover:bg-white/10 border border-white/8 hover:border-white/15 px-3 py-1.5 text-xs font-semibold text-white transition-colors"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => setDeleteTarget(match)}
                        className="rounded-lg bg-red-500/8 hover:bg-red-500/18 border border-red-500/20 px-3 py-1.5 text-xs font-semibold text-red-400 transition-colors"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* ── Pagination ── */}
            {totalPages > 1 && (
              <div className="flex items-center justify-between pt-2">
                <span className="text-xs text-gray-600 tabular-nums">
                  Page {page} of {totalPages} · {filtered.length} total
                </span>
                <div className="flex items-center gap-2">
                  <button
                    disabled={page === 1}
                    onClick={() => setPage((p) => p - 1)}
                    className="rounded-xl border border-white/8 bg-white/3 hover:bg-white/8 px-4 py-2 text-xs font-semibold text-gray-400 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                  >
                    ← Prev
                  </button>
                  <div className="flex items-center gap-1">
                    {Array.from({ length: totalPages }, (_, i) => i + 1)
                      .filter(
                        (n) =>
                          n === 1 ||
                          n === totalPages ||
                          Math.abs(n - page) <= 1,
                      )
                      .reduce((acc, n, idx, arr) => {
                        if (idx > 0 && n - arr[idx - 1] > 1) acc.push("…");
                        acc.push(n);
                        return acc;
                      }, [])
                      .map((n, i) =>
                        n === "…" ? (
                          <span
                            key={`d${i}`}
                            className="px-1.5 text-xs text-gray-600"
                          >
                            …
                          </span>
                        ) : (
                          <button
                            key={n}
                            onClick={() => setPage(n)}
                            className={`h-8 w-8 rounded-lg text-xs font-bold transition-colors ${page === n ? "bg-indigo-600 text-white" : "border border-white/8 bg-white/3 hover:bg-white/8 text-gray-500"}`}
                          >
                            {n}
                          </button>
                        ),
                      )}
                  </div>
                  <button
                    disabled={page === totalPages}
                    onClick={() => setPage((p) => p + 1)}
                    className="rounded-xl border border-white/8 bg-white/3 hover:bg-white/8 px-4 py-2 text-xs font-semibold text-gray-400 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                  >
                    Next →
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* ── Delete confirmation modal ── */}
      <DeleteConfirm
        match={deleteTarget}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
        submitting={deletingId}
      />

      {/* ── Create / Edit modal ── */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/92 backdrop-blur-sm px-4">
          <div className="w-full max-w-2xl rounded-2xl border border-white/8 bg-[#0b0f1e] shadow-[0_24px_80px_rgba(0,0,0,0.7)] overflow-hidden flex flex-col max-h-[92vh]">
            {/* Modal header */}
            <div className="flex items-center justify-between px-4 sm:px-6 py-4 sm:py-5 border-b border-white/6 flex-shrink-0">
              <div>
                <p className="text-[9px] sm:text-[10px] font-bold uppercase tracking-[0.2em] text-gray-500 mb-0.5">
                  {isEditing ? "Editing Match" : "New Match"}
                </p>
                <h3 className="text-sm sm:text-base font-bold text-white">
                  {isEditing ? "Update Match Details" : "Create a New Match"}
                </h3>
              </div>
              <button
                onClick={closeModal}
                className="h-7 w-7 sm:h-8 sm:w-8 rounded-lg bg-white/5 hover:bg-white/10 border border-white/6 flex items-center justify-center text-gray-400 hover:text-white transition-colors text-lg sm:text-xl leading-none flex-shrink-0"
              >
                ×
              </button>
            </div>

            {/* Scrollable form body */}
            <div className="overflow-y-auto flex-1 px-4 sm:px-6 py-5 sm:py-6 space-y-6 sm:space-y-7">
              {/* API-level error — stays inside modal so backdrop remains dark */}
              {modalError && (
                <div className="flex items-start gap-3 rounded-xl border border-red-500/20 bg-red-500/6 px-4 py-3.5">
                  <span className="text-red-400 mt-0.5 flex-shrink-0">⚠</span>
                  <p className="text-sm text-red-300 leading-snug">
                    {modalError}
                  </p>
                </div>
              )}

              {/* ── Section: Teams ── */}
              <div>
                <SectionHeader title="Teams" />
                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-5 gap-y-4">
                  <Field label="Home Team" error={fieldErrors.homeTeam}>
                    <input
                      value={form.homeTeam}
                      onChange={(e) => setField("homeTeam", e.target.value)}
                      placeholder="e.g. Brazil"
                      className={inputCls("homeTeam")}
                    />
                  </Field>
                  <Field
                    label="Home Team Flag URL"
                    error={fieldErrors.homeTeamFlag}
                    hint="Direct image URL for the flag"
                  >
                    <input
                      value={form.homeTeamFlag}
                      onChange={(e) => setField("homeTeamFlag", e.target.value)}
                      placeholder="https://…"
                      className={inputCls("homeTeamFlag")}
                    />
                  </Field>
                  <Field label="Away Team" error={fieldErrors.awayTeam}>
                    <input
                      value={form.awayTeam}
                      onChange={(e) => setField("awayTeam", e.target.value)}
                      placeholder="e.g. Argentina"
                      className={inputCls("awayTeam")}
                    />
                  </Field>
                  <Field
                    label="Away Team Flag URL"
                    error={fieldErrors.awayTeamFlag}
                    hint="Direct image URL for the flag"
                  >
                    <input
                      value={form.awayTeamFlag}
                      onChange={(e) => setField("awayTeamFlag", e.target.value)}
                      placeholder="https://…"
                      className={inputCls("awayTeamFlag")}
                    />
                  </Field>
                </div>
              </div>

              {/* ── Section: Schedule & Location ── */}
              <div>
                <SectionHeader title="Schedule & Location" />
                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-5 gap-y-4">
                  <Field
                    label="Match Date & Time"
                    error={fieldErrors.matchDate}
                  >
                    <input
                      type="datetime-local"
                      value={form.matchDate}
                      onChange={(e) => setField("matchDate", e.target.value)}
                      className={`${inputCls("matchDate")} [color-scheme:dark]`}
                    />
                  </Field>
                  <Field label="Venue" error={fieldErrors.venue}>
                    <input
                      value={form.venue}
                      onChange={(e) => setField("venue", e.target.value)}
                      placeholder="e.g. Lusail Stadium"
                      className={inputCls("venue")}
                    />
                  </Field>
                  <Field label="City" error={fieldErrors.city}>
                    <input
                      value={form.city}
                      onChange={(e) => setField("city", e.target.value)}
                      placeholder="e.g. Lusail"
                      className={inputCls("city")}
                    />
                  </Field>
                </div>
              </div>

              {/* ── Section: Competition ── */}
              <div>
                <SectionHeader title="Competition" />
                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-5 gap-y-4">
                  <Field label="Stage" error={fieldErrors.stage}>
                    <select
                      value={form.stage}
                      onChange={(e) => {
                        const v = e.target.value;
                        setForm((prev) => ({
                          ...prev,
                          stage: v,
                          group: v === "Group Stage" ? prev.group : "",
                        }));
                        if (fieldErrors.stage)
                          setFieldErrors((p) => {
                            const n = { ...p };
                            delete n.stage;
                            return n;
                          });
                      }}
                      className="w-full rounded-xl border border-white/8 bg-[#0a0e1c] px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-indigo-500/40 transition-colors appearance-none cursor-pointer"
                    >
                      {STAGE_OPTIONS.slice(1).map((s) => (
                        <option
                          key={s}
                          value={s}
                          className="bg-[#0b0f1e] text-white"
                        >
                          {s}
                        </option>
                      ))}
                    </select>
                  </Field>
                  {form.stage === "Group Stage" && (
                    <Field label="Group" error={fieldErrors.group}>
                      <input
                        value={form.group}
                        onChange={(e) => setField("group", e.target.value)}
                        placeholder="e.g. Group A"
                        className={inputCls("group")}
                      />
                    </Field>
                  )}
                </div>
              </div>

              {/* ── Section: Match Status & Score ── */}
              <div>
                <SectionHeader
                  title="Match Status & Score"
                  subtitle="Update live or final scores here"
                />
                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-5 gap-y-4">
                  {/* Status dropdown */}
                  <Field label="Status">
                    <select
                      value={form.status}
                      onChange={(e) => setField("status", e.target.value)}
                      className="w-full rounded-xl border border-white/8 bg-[#0a0e1c] px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-indigo-500/40 transition-colors appearance-none cursor-pointer"
                    >
                      <option
                        value="Not Started"
                        className="bg-[#0b0f1e] text-white"
                      >
                        Not Started
                      </option>
                      <option value="Live" className="bg-[#0b0f1e] text-white">
                        Live
                      </option>
                      <option
                        value="Finished"
                        className="bg-[#0b0f1e] text-white"
                      >
                        Finished
                      </option>
                    </select>
                  </Field>
                </div>

                {/* Score fields — only visible when Live or Finished */}
                {(form.status === "Live" || form.status === "Finished") && (
                  <div className="mt-4 rounded-xl border border-white/6 bg-white/2 p-4">
                    <p className="text-[11px] text-gray-500 mb-3 font-medium">
                      {form.status === "Live" ? "Current Score" : "Final Score"}
                    </p>
                    <div className="grid grid-cols-[1fr_auto_1fr] items-end gap-4">
                      {/* Home score */}
                      <Field
                        label={form.homeTeam || "Home Team"}
                        error={fieldErrors.homeScore}
                      >
                        <input
                          type="number"
                          min="0"
                          value={form.homeScore}
                          onChange={(e) =>
                            setField("homeScore", e.target.value)
                          }
                          placeholder="0"
                          className={`${inputCls("homeScore")} text-center text-2xl font-black tabular-nums`}
                        />
                      </Field>
                      {/* Score separator */}
                      <div className="pb-2.5 text-2xl font-black text-gray-600 select-none">
                        –
                      </div>
                      {/* Away score */}
                      <Field
                        label={form.awayTeam || "Away Team"}
                        error={fieldErrors.awayScore}
                      >
                        <input
                          type="number"
                          min="0"
                          value={form.awayScore}
                          onChange={(e) =>
                            setField("awayScore", e.target.value)
                          }
                          placeholder="0"
                          className={`${inputCls("awayScore")} text-center text-2xl font-black tabular-nums`}
                        />
                      </Field>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Modal footer */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-end gap-2 sm:gap-3 px-4 sm:px-6 py-3 sm:py-4 border-t border-white/6 bg-black/20 flex-shrink-0">
              <button
                onClick={closeModal}
                className="rounded-xl border border-white/10 bg-white/3 hover:bg-white/7 px-4 sm:px-5 py-2.5 text-xs sm:text-sm font-semibold text-gray-300 transition-colors"
              >
                Cancel
              </button>
              <button
                disabled={submitting}
                onClick={handleSubmit}
                className={`rounded-xl px-5 sm:px-6 py-2.5 text-xs sm:text-sm font-bold transition-all disabled:opacity-40 disabled:cursor-not-allowed ${
                  isEditing
                    ? "bg-amber-500 hover:bg-amber-400 text-black shadow-[0_4px_20px_rgba(245,158,11,0.2)]"
                    : "bg-emerald-500 hover:bg-emerald-400 text-black shadow-[0_4px_20px_rgba(52,211,153,0.2)]"
                }`}
              >
                {submitting
                  ? isEditing
                    ? "Updating…"
                    : "Creating…"
                  : isEditing
                    ? "Update Match"
                    : "Create Match"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
