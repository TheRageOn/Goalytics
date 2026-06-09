/*
 * Admin Layout
 * Responsive layout wrapper for all admin pages with navigation bar and main content area.
 * Optimized for mobile (sm), tablet (md/lg), and desktop (xl/2xl) devices.
 */

import AdminNavBar from "@/components/AdminNavBar";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-[#050816] text-white flex flex-col">
      <AdminNavBar />
      {/* Responsive container with mobile-first padding and max-width */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 md:px-8 py-6 sm:py-8 md:py-10 lg:py-12">
        {children}
      </main>
    </div>
  );
}
