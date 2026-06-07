/*
 * Admin Layout
 * Layout wrapper for all admin pages with navigation bar and main content area.
 */

import AdminNavBar from "@/components/AdminNavBar";

export default function AdminLayout({ children }) {
  return (
    <div className="min-h-screen bg-[#050816] text-white">
      <AdminNavBar />
      <main className="max-w-6xl mx-auto px-6 py-10">{children}</main>
    </div>
  );
}
