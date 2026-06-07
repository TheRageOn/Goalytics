/*
 * User Layout
 * Layout wrapper for all user pages with navigation bar and main content area.
 */

import NavBar from "@/components/NavBar";

export default function UserLayout({ children }) {
  return (
    <div className="min-h-screen bg-[#050816] text-white">
      <NavBar />
      <main className="max-w-6xl mx-auto px-6 py-10">{children}</main>
    </div>
  );
}
