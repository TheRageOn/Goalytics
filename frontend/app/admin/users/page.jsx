/*
 * Admin Users Page
 * Displays all users with ability to create, update, and delete user accounts.
 * Excludes admin users from management. Requires admin authentication.
 */

"use client";

import { useEffect, useState, useRef } from "react";
import { useRouter } from "next/navigation";
import {
  getToken,
  getUser,
  getUsers,
  createUser,
  updateUser,
  deleteUser,
} from "@/lib/api";

/* Pagination size */
const PAGE_SIZE = 10;

/* Default empty user form */
const EMPTY_FORM = {
  fullName: "",
  email: "",
  password: "",
  gender: "male",
  totalPoints: 0,
  role: "User",
};

const FIELD_LABELS = {
  fullName: "Full Name",
  email: "Email Address",
  password: "Password",
  gender: "Gender",
  totalPoints: "Total Points",
  role: "Role",
};

// ─── Validation ───────────────────────────────────────────────────────────────

function validateForm(form, isEditing) {
  const errors = {};
  if (!form.fullName?.trim()) errors.fullName = "Full Name is required.";
  if (!form.email?.trim()) errors.email = "Email Address is required.";
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email))
    errors.email = "Enter a valid email address.";
  if (!isEditing && !form.password?.trim())
    errors.password = "Password is required.";
  if (!form.gender) errors.gender = "Gender is required.";
  if (form.totalPoints !== "" && isNaN(Number(form.totalPoints)))
    errors.totalPoints = "Total Points must be a number.";
  return errors;
}

// ─── Small helpers ────────────────────────────────────────────────────────────

// Gender icon beside name
function GenderIcon({ gender }) {
  if (gender === "male") return <span className="text-sky-400 text-xs">♂</span>;
  if (gender === "female")
    return <span className="text-pink-400 text-xs">♀</span>;
  return <span className="text-gray-500 text-xs">⚥</span>;
}

// Deterministic colour avatar from name initials
function Avatar({ name }) {
  const initials = name
    ? name
        .split(" ")
        .map((w) => w[0])
        .slice(0, 2)
        .join("")
        .toUpperCase()
    : "?";
  const hue = name
    ? [...name].reduce((acc, c) => acc + c.charCodeAt(0), 0) % 360
    : 200;
  return (
    <div
      className="h-9 w-9 rounded-xl flex items-center justify-center text-xs font-bold flex-shrink-0 select-none"
      style={{
        background: `hsl(${hue},35%,22%)`,
        color: `hsl(${hue},70%,70%)`,
        border: `1px solid hsl(${hue},40%,28%)`,
      }}
    >
      {initials}
    </div>
  );
}

// Role badge
function RoleBadge({ role }) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-widest ${
        role === "Admin"
          ? "text-amber-400 bg-amber-500/10 border-amber-500/25"
          : "text-indigo-400 bg-indigo-500/10 border-indigo-500/25"
      }`}
    >
      {role || "User"}
    </span>
  );
}

// Auto-dismissing top-right toast
function Toast({ toast }) {
  if (!toast) return null;
  const isErr = toast.type === "error";
  return (
    <div
      className={`fixed top-5 right-5 z-[200] flex items-start gap-3 rounded-2xl border px-5 py-4 shadow-2xl max-w-xs w-full ${
        isErr
          ? "bg-[#160808] border-red-500/30 text-red-300"
          : "bg-[#071410] border-emerald-500/30 text-emerald-300"
      }`}
    >
      <span className="mt-0.5 text-base flex-shrink-0">
        {isErr ? "⚠" : "✓"}
      </span>
      <span className="text-sm font-medium leading-snug">{toast.text}</span>
    </div>
  );
}

// Delete confirmation modal
function DeleteConfirm({ user, onConfirm, onCancel, submitting }) {
  if (!user) return null;
  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/90 backdrop-blur-sm px-4">
      <div className="w-full max-w-sm rounded-2xl border border-white/10 bg-[#0f1525] p-7 shadow-2xl">
        <div className="mb-5">
          <p className="text-[10px] text-gray-500 uppercase tracking-widest mb-1">
            Confirm Delete
          </p>
          <h2 className="text-lg font-bold text-white">Remove this user?</h2>
        </div>
        {/* User preview */}
        <div className="rounded-xl bg-white/4 border border-white/8 p-4 mb-4 flex items-center gap-3">
          <Avatar name={user.fullName} />
          <div className="min-w-0">
            <p className="text-sm font-semibold text-white truncate">
              {user.fullName}
            </p>
            <p className="text-xs text-gray-500 truncate">{user.email}</p>
          </div>
        </div>
        <p className="text-[11px] text-gray-500 mb-5 text-center leading-relaxed">
          This will permanently delete the account and all predictions made by
          this user.
        </p>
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
            {submitting ? "Deleting…" : "Delete User"}
          </button>
        </div>
      </div>
    </div>
  );
}

// Labelled field wrapper with inline error
function Field({ label, error, children }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label
        className={`text-xs font-semibold tracking-wide ${error ? "text-red-400" : "text-gray-400"}`}
      >
        {label}
      </label>
      {children}
      {error && (
        <p className="text-[11px] text-red-400 leading-snug">{error}</p>
      )}
    </div>
  );
}

// Section divider header inside modal
function SectionHeader({ title }) {
  return (
    <div className="flex items-center gap-3 mb-4">
      <div className="flex-1 h-px bg-white/6" />
      <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-gray-500">
        {title}
      </p>
      <div className="flex-1 h-px bg-white/6" />
    </div>
  );
}

// ─── Main component ───────────────────────────────────────────────────────────

export default function AdminUsers() {
  const router = useRouter();

  // User list
  const [users, setUsers] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [genderFilter, setGenderFilter] = useState("All");
  const [page, setPage] = useState(1);

  // Modal
  const [showModal, setShowModal] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [originalForm, setOriginalForm] = useState(null);
  const [fieldErrors, setFieldErrors] = useState({});
  const [modalError, setModalError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Delete
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deletingId, setDeletingId] = useState(false);

  // Toast
  const [toast, setToast] = useState(null);
  const toastTimer = useRef(null);

  // Show toast and auto-dismiss after 3 s
  const showToast = (text, type = "success") => {
    if (toastTimer.current) clearTimeout(toastTimer.current);
    setToast({ text, type });
    toastTimer.current = setTimeout(() => setToast(null), 3000);
  };

  // Auth guard + initial load
  useEffect(() => {
    const token = getToken();
    const user = getUser();
    if (!token || !user || user.role !== "Admin") {
      router.push("/login");
      return;
    }
    loadUsers();
  }, [router]);

  // Fetch users from backend
  const loadUsers = async () => {
    try {
      setLoading(true);
      const res = await getUsers();
      setUsers(res.data || []);
      setFiltered(res.data || []);
    } catch (err) {
      showToast(err.message || "Failed to load users.", "error");
    } finally {
      setLoading(false);
    }
  };

  // Re-apply search + gender filter
  useEffect(() => {
    let list = users;
    if (genderFilter !== "All") {
      list = list.filter((u) => u.gender === genderFilter.toLowerCase());
    }
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      list = list.filter(
        (u) =>
          u.fullName?.toLowerCase().includes(q) ||
          u.email?.toLowerCase().includes(q),
      );
    }
    setFiltered(list);
    setPage(1);
  }, [search, genderFilter, users]);

  // Pagination slice
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  // Summary counts
  const totalMale = users.filter((u) => u.gender === "male").length;
  const totalFemale = users.filter((u) => u.gender === "female").length;
  const totalOther = users.filter((u) => u.gender === "other").length;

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

  // Open create modal
  const openCreate = () => {
    setForm(EMPTY_FORM);
    setOriginalForm(null);
    setFieldErrors({});
    setModalError("");
    setIsEditing(false);
    setEditingId(null);
    setShowModal(true);
  };

  // Open edit modal pre-filled
  const openEdit = (user) => {
    const f = {
      fullName: user.fullName || "",
      email: user.email || "",
      password: "",
      gender: user.gender || "male",
      totalPoints: user.totalPoints ?? 0,
      role: user.role || "User",
    };
    setForm(f);
    setOriginalForm(f);
    setFieldErrors({});
    setModalError("");
    setEditingId(user._id);
    setIsEditing(true);
    setShowModal(true);
  };

  // Close and reset modal
  const closeModal = () => {
    setShowModal(false);
    setIsEditing(false);
    setEditingId(null);
    setForm(EMPTY_FORM);
    setOriginalForm(null);
    setFieldErrors({});
    setModalError("");
  };

  // Validate and submit create or update
  const handleSubmit = async () => {
    // Silently close if nothing changed on edit
    if (isEditing && originalForm) {
      const keys = Object.keys(originalForm).filter((k) => k !== "password");
      const unchanged =
        keys.every((k) => (form[k] ?? "") === (originalForm[k] ?? "")) &&
        !form.password?.trim();
      if (unchanged) {
        closeModal();
        return;
      }
    }

    const errors = validateForm(form, isEditing);
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    try {
      setSubmitting(true);
      setModalError("");
      const payload = { ...form, totalPoints: Number(form.totalPoints) || 0 };
      // Don't send empty password on edit
      if (isEditing && !payload.password?.trim()) delete payload.password;

      if (isEditing && editingId) {
        await updateUser(editingId, payload);
        showToast("User updated successfully.");
      } else {
        await createUser(payload);
        showToast("User created successfully.");
      }
      await loadUsers();
      closeModal();
    } catch (err) {
      setModalError(
        err.message ||
          (isEditing ? "Failed to update user." : "Failed to create user."),
      );
    } finally {
      setSubmitting(false);
    }
  };

  // Delete user + all their predictions
  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      setDeletingId(true);
      await deleteUser(deleteTarget._id);
      showToast("User deleted successfully.");
      await loadUsers();
    } catch (err) {
      showToast(err.message || "Failed to delete user.", "error");
    } finally {
      setDeletingId(false);
      setDeleteTarget(null);
    }
  };

  // Base input class — red border on error
  const inputCls = (key) =>
    `w-full rounded-xl border px-3.5 py-2.5 text-sm text-white placeholder-gray-600 bg-[#0a0e1c] focus:outline-none transition-colors focus:bg-[#0d1124] ${
      fieldErrors[key]
        ? "border-red-500/50 focus:border-red-400/70"
        : "border-white/8 focus:border-indigo-500/40"
    }`;

  // ─── Render ───────────────────────────────────────────────────────────────────

  return (
    <>
      {/* Global toast */}
      <Toast toast={toast} />

      <div className="space-y-8">
        {/* ── Page header ── */}
        <section className="space-y-1.5">
          <p className="text-[10px] font-bold uppercase tracking-[0.35em] text-indigo-400">
            Admin · Users
          </p>
          <h1 className="text-3xl font-black tracking-tight text-white">
            User Management
          </h1>
          <p className="text-sm text-gray-500 max-w-xl leading-relaxed">
            Manage registered platform users — create accounts, update details,
            and remove users with all their data.
          </p>
        </section>

        {/* ── Summary stat cards ── */}
        {!loading && users.length > 0 && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {[
              {
                label: "Total Users",
                value: users.length,
                color: "text-white",
              },
              { label: "Male", value: totalMale, color: "text-sky-400" },
              { label: "Female", value: totalFemale, color: "text-pink-400" },
              { label: "Other", value: totalOther, color: "text-purple-400" },
            ].map(({ label, value, color }) => (
              <div
                key={label}
                className="rounded-2xl border border-white/6 bg-[#111629] px-5 py-4"
              >
                <div className={`text-2xl font-black tabular-nums ${color}`}>
                  {value}
                </div>
                <div className="text-[10px] text-gray-500 uppercase tracking-widest mt-0.5 font-bold">
                  {label}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* ── Toolbar: search + filters + add button ── */}
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div className="flex items-center gap-3 flex-wrap flex-1">
            {/* Search */}
            <div className="relative min-w-[200px] max-w-sm flex-1">
              <svg
                className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-600"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M21 21l-4.35-4.35M17 11A6 6 0 1 1 5 11a6 6 0 0 1 12 0z"
                />
              </svg>
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by name or email…"
                className="w-full rounded-xl border border-white/8 bg-[#111629] pl-10 pr-9 py-2.5 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-indigo-500/40 transition-colors"
              />
              {search && (
                <button
                  onClick={() => setSearch("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-white transition-colors text-xl leading-none"
                >
                  ×
                </button>
              )}
            </div>

            {/* Gender filter pills */}
            <div className="flex items-center gap-2">
              {["All", "Male", "Female", "Other"].map((g) => (
                <button
                  key={g}
                  onClick={() => setGenderFilter(g)}
                  className={`rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors ${
                    genderFilter === g
                      ? "border-indigo-500/50 bg-indigo-600/20 text-indigo-300"
                      : "border-white/8 bg-white/3 text-gray-400 hover:bg-white/7 hover:text-white"
                  }`}
                >
                  {g}
                </button>
              ))}
            </div>
          </div>

          {/* Add user button */}
          <button
            onClick={openCreate}
            className="rounded-xl bg-indigo-600 hover:bg-indigo-500 px-5 py-2.5 text-sm font-bold text-white transition-colors shadow-[0_4px_20px_rgba(99,102,241,0.2)] flex-shrink-0"
          >
            + Add User
          </button>
        </div>

        {/* ── Content ── */}
        {loading ? (
          /* Loading spinner */
          <div className="flex items-center justify-center py-28 gap-4 text-gray-600">
            <div className="h-8 w-8 rounded-full border-2 border-white/15 border-t-white/60 animate-spin" />
            <span className="text-sm">Loading users…</span>
          </div>
        ) : filtered.length === 0 ? (
          /* Empty state */
          <div className="rounded-2xl border border-white/6 bg-[#111629] p-16 text-center space-y-3">
            <div className="text-4xl">👤</div>
            <p className="text-base font-bold text-white">
              {search || genderFilter !== "All"
                ? "No users match your search"
                : "No users registered yet"}
            </p>
            <p className="text-sm text-gray-500">
              {search || genderFilter !== "All"
                ? "Try adjusting your filters."
                : "Users will appear here once they register."}
            </p>
            {(search || genderFilter !== "All") && (
              <button
                onClick={() => {
                  setSearch("");
                  setGenderFilter("All");
                }}
                className="text-xs text-indigo-400 hover:text-indigo-300 font-semibold transition-colors"
              >
                Clear filters
              </button>
            )}
          </div>
        ) : (
          <>
            {/* ── Table column headers — identical grid to rows ── */}
            <div className="hidden md:grid grid-cols-[2.5fr_2fr_0.7fr_0.8fr_0.8fr_auto]">
              {["User", "Email", "Gender", "Role", "Points", ""].map((h, i) => (
                <div
                  key={i}
                  className="px-5 py-2 text-[10px] font-bold uppercase tracking-widest text-gray-600"
                >
                  {h}
                </div>
              ))}
            </div>

            {/* ── User rows ── */}
            <div className="space-y-2">
              {paginated.map((user) => (
                <div
                  key={user._id}
                  className="rounded-2xl border border-white/6 bg-[#111629] hover:border-white/12 hover:bg-[#141a2e] transition-all duration-150"
                >
                  <div className="grid grid-cols-1 md:grid-cols-[2.5fr_2fr_0.7fr_0.8fr_0.8fr_auto] divide-y md:divide-y-0 md:divide-x divide-white/5 items-center">
                    {/* Avatar + name */}
                    <div className="px-5 py-4 flex items-center gap-3">
                      <Avatar name={user.fullName} />
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-white truncate">
                          {user.fullName}
                        </p>
                        <p className="text-[11px] text-gray-500 md:hidden truncate">
                          {user.email}
                        </p>
                        <p className="text-[11px] text-gray-600">
                          {new Date(user.createdAt).toLocaleDateString(
                            undefined,
                            { day: "numeric", month: "short", year: "numeric" },
                          )}
                        </p>
                      </div>
                    </div>

                    {/* Email */}
                    <div className="px-5 py-4 hidden md:flex items-center">
                      <span className="text-sm text-gray-400 truncate">
                        {user.email}
                      </span>
                    </div>

                    {/* Gender */}
                    <div className="px-5 py-4 flex items-center gap-1.5">
                      <GenderIcon gender={user.gender} />
                      <span className="text-xs text-gray-400 capitalize">
                        {user.gender}
                      </span>
                    </div>

                    {/* Role */}
                    <div className="px-5 py-4 flex items-center">
                      <RoleBadge role={user.role} />
                    </div>

                    {/* Points */}
                    <div className="px-5 py-4 flex items-center gap-1.5">
                      <span className="text-sm font-bold text-amber-300 tabular-nums">
                        {user.totalPoints ?? 0}
                      </span>
                      <span className="text-[10px] text-gray-600 uppercase tracking-wide font-semibold">
                        pts
                      </span>
                    </div>

                    {/* Actions */}
                    <div className="px-4 py-4 flex items-center gap-2 justify-end w-full md:w-[110px]">
                      <button
                        onClick={() => openEdit(user)}
                        className="rounded-lg bg-white/5 hover:bg-white/10 border border-white/8 hover:border-white/15 px-3 py-1.5 text-xs font-semibold text-white transition-colors"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => setDeleteTarget(user)}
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
                  Page {page} of {totalPages} · {filtered.length} users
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
        user={deleteTarget}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
        submitting={deletingId}
      />

      {/* ── Create / Edit modal ── */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/92 backdrop-blur-sm px-4">
          <div className="w-full max-w-lg rounded-2xl border border-white/8 bg-[#0b0f1e] shadow-[0_24px_80px_rgba(0,0,0,0.7)] overflow-hidden flex flex-col max-h-[92vh]">
            {/* Modal header */}
            <div className="flex items-center justify-between px-4 sm:px-6 py-4 sm:py-5 border-b border-white/6 flex-shrink-0">
              <div>
                <p className="text-[9px] sm:text-[10px] font-bold uppercase tracking-[0.2em] text-gray-500 mb-0.5">
                  {isEditing ? "Editing User" : "New User"}
                </p>
                <h3 className="text-sm sm:text-base font-bold text-white">
                  {isEditing ? "Update User Details" : "Create a New User"}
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
            <div className="overflow-y-auto flex-1 px-4 sm:px-6 py-5 sm:py-6 space-y-5 sm:space-y-6">
              {/* API-level error inside modal so backdrop stays dark */}
              {modalError && (
                <div className="flex items-start gap-3 rounded-xl border border-red-500/20 bg-red-500/6 px-4 py-3.5">
                  <span className="text-red-400 mt-0.5 flex-shrink-0">⚠</span>
                  <p className="text-sm text-red-300 leading-snug">
                    {modalError}
                  </p>
                </div>
              )}

              {/* ── Section: Identity ── */}
              <div>
                <SectionHeader title="Identity" />
                <div className="grid grid-cols-1 gap-4">
                  <Field label="Full Name" error={fieldErrors.fullName}>
                    <input
                      value={form.fullName}
                      onChange={(e) => setField("fullName", e.target.value)}
                      placeholder="e.g. Rijan Karki"
                      className={inputCls("fullName")}
                    />
                  </Field>
                  <Field label="Email Address" error={fieldErrors.email}>
                    <input
                      value={form.email}
                      onChange={(e) => setField("email", e.target.value)}
                      placeholder="e.g. rijan@gmail.com"
                      className={inputCls("email")}
                    />
                  </Field>
                  <Field
                    label={
                      isEditing
                        ? "New Password (leave blank to keep current)"
                        : "Password"
                    }
                    error={fieldErrors.password}
                  >
                    <input
                      type="password"
                      value={form.password}
                      onChange={(e) => setField("password", e.target.value)}
                      placeholder={
                        isEditing
                          ? "Leave blank to keep current password"
                          : "Min 6 characters"
                      }
                      className={inputCls("password")}
                    />
                  </Field>
                </div>
              </div>

              {/* ── Section: Profile ── */}
              <div>
                <SectionHeader title="Profile" />
                <div className="grid grid-cols-2 gap-4">
                  <Field label="Gender" error={fieldErrors.gender}>
                    <select
                      value={form.gender}
                      onChange={(e) => setField("gender", e.target.value)}
                      className="w-full rounded-xl border border-white/8 bg-[#0a0e1c] px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-indigo-500/40 transition-colors appearance-none cursor-pointer"
                    >
                      <option value="male" className="bg-[#0b0f1e]">
                        Male
                      </option>
                      <option value="female" className="bg-[#0b0f1e]">
                        Female
                      </option>
                      <option value="other" className="bg-[#0b0f1e]">
                        Other
                      </option>
                    </select>
                  </Field>
                  <Field label="Role" error={fieldErrors.role}>
                    <select
                      value={form.role}
                      onChange={(e) => setField("role", e.target.value)}
                      className="w-full rounded-xl border border-white/8 bg-[#0a0e1c] px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-indigo-500/40 transition-colors appearance-none cursor-pointer"
                    >
                      <option value="User" className="bg-[#0b0f1e]">
                        User
                      </option>
                      <option value="Admin" className="bg-[#0b0f1e]">
                        Admin
                      </option>
                    </select>
                  </Field>
                </div>
              </div>

              {/* ── Section: Points ── */}
              <div>
                <SectionHeader title="Points" />
                <Field label="Total Points" error={fieldErrors.totalPoints}>
                  <input
                    type="number"
                    min="0"
                    value={form.totalPoints}
                    onChange={(e) => setField("totalPoints", e.target.value)}
                    placeholder="0"
                    className={inputCls("totalPoints")}
                  />
                </Field>
              </div>
            </div>

            {/* Modal footer */}
            <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-white/6 bg-black/20 flex-shrink-0">
              <button
                onClick={closeModal}
                className="rounded-xl border border-white/10 bg-white/3 hover:bg-white/7 px-5 py-2.5 text-sm font-semibold text-gray-300 transition-colors"
              >
                Cancel
              </button>
              <button
                disabled={submitting}
                onClick={handleSubmit}
                className={`rounded-xl px-6 py-2.5 text-sm font-bold transition-all disabled:opacity-40 disabled:cursor-not-allowed ${
                  isEditing
                    ? "bg-amber-500 hover:bg-amber-400 text-black shadow-[0_4px_20px_rgba(245,158,11,0.2)]"
                    : "bg-indigo-600 hover:bg-indigo-500 text-white shadow-[0_4px_20px_rgba(99,102,241,0.25)]"
                }`}
              >
                {submitting
                  ? isEditing
                    ? "Updating…"
                    : "Creating…"
                  : isEditing
                    ? "Update User"
                    : "Create User"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
