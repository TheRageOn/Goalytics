/*
 * User Layout — wraps all /user/* pages
 * Centres content, provides consistent padding
 */

"use client";

import NavBar from "@/components/NavBar";

export default function UserLayout({ children }: { children: React.ReactNode }) {
  return (
    <div
      style={{
        minHeight: "100vh",
        background: "var(--g-black)", /* let stadium canvas show through if present */
      }}
    >
      <NavBar />
      {/* Page content — centred, max 1200px, comfortable padding */}
      <main
        style={{
          maxWidth: 1200,
          margin: "0 auto",
          padding: "36px 32px 64px",
        }}
      >
        {children}
      </main>
    </div>
  );
}
