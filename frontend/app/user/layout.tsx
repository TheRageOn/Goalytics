/*
 * User Layout — wraps all /user/* pages
 * Centres content, provides consistent padding with breathing room
 */

"use client";

import NavBar from "@/components/NavBar";

export default function UserLayout({ children }: { children: React.ReactNode }) {
  return (
    <div
      style={{
        minHeight: "100vh",
        background: "var(--g-black)",
      }}
    >
      <NavBar />
      {/* Page content — centred, max 1240px, generous padding */}
      <main
        style={{
          maxWidth: "1240px",
          margin: "0 auto",
          padding: "clamp(40px, 5vw, 80px) clamp(24px, 4vw, 48px) clamp(64px, 6vw, 96px)",
        }}
      >
        {children}
      </main>
    </div>
  );
}
