/*
 * NavBar — Goalytics User
 * Matches the gold/dark tactical design system
 */
"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { LogOut, User as UserIcon } from "lucide-react";
import { logout } from "@/lib/api";
import LogoutModal from "@/components/LogoutModal";

const NAV_ITEMS = [
  { label: "Dashboard",      href: "/user/dashboard" },
  { label: "Groups",         href: "/user/groups" },
  { label: "Matches",        href: "/user/matches" },
  { label: "My Predictions", href: "/user/predictions" },
  { label: "Leaderboard",    href: "/user/leaderboard" },
];

export default function NavBar() {
  const pathname = usePathname();
  const router   = useRouter();
  const [showLogout, setShowLogout] = useState(false);

  const handleLogoutConfirm = () => {
    logout();
    setShowLogout(false);
    router.push("/login");
  };

  return (
    <>
      <style>{`
        .nav-link          { font-family:var(--font-body); font-size:12px; font-weight:500;
                             letter-spacing:.08em; padding:6px 14px; border-radius:4px;
                             color:var(--g-text); text-decoration:none;
                             transition:color .15s, background .15s; white-space:nowrap; }
        .nav-link:hover    { color:var(--g-cream); background:rgba(201,168,76,.07); }
        .nav-link.active   { color:var(--g-gold);  background:rgba(201,168,76,.12);
                             border:1px solid rgba(201,168,76,.25); }
        .nav-link:not(.active){ border:1px solid transparent; }

        .nav-btn           { display:inline-flex; align-items:center; gap:6px;
                             font-family:var(--font-body); font-size:11px; font-weight:600;
                             letter-spacing:.1em; padding:7px 14px; border-radius:4px;
                             cursor:pointer; transition:all .15s; white-space:nowrap; }
        .nav-btn-ghost     { background:transparent; border:1px solid rgba(201,168,76,.18);
                             color:var(--g-text); }
        .nav-btn-ghost:hover{ background:rgba(201,168,76,.08); border-color:rgba(201,168,76,.35);
                              color:var(--g-cream); }
        .nav-btn-logout    { background:transparent; border:1px solid rgba(201,168,76,.14);
                             color:var(--g-muted); }
        .nav-btn-logout:hover{ background:rgba(139,32,32,.25); border-color:rgba(139,32,32,.5);
                               color:#e87070; }
      `}</style>

      <header style={{
        position:   "sticky",
        top:        0,
        zIndex:     50,
        background: "rgba(8,8,6,.92)",
        backdropFilter: "blur(20px)",
        borderBottom: "1px solid rgba(201,168,76,.1)",
      }}>
        <div style={{
          maxWidth: 1200,
          margin:   "0 auto",
          padding:  "0 32px",
          height:   64,
          display:  "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 24,
        }}>

          {/* ── Logo ── */}
          <Link href="/user/dashboard" style={{ textDecoration: "none", flexShrink: 0 }}>
            <span style={{
              fontFamily: "var(--font-display)",
              fontSize:   22,
              color:      "var(--g-cream)",
              letterSpacing: ".06em",
              display:    "flex",
              alignItems: "center",
              gap:        8,
            }}>
              {/* pitch icon */}
              <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                <rect x="1" y="3" width="18" height="14" rx="2"
                      stroke="rgba(201,168,76,.7)" strokeWidth="1.4"/>
                <line x1="10" y1="3" x2="10" y2="17"
                      stroke="rgba(201,168,76,.4)" strokeWidth="1"/>
                <circle cx="10" cy="10" r="3"
                        stroke="rgba(201,168,76,.4)" strokeWidth="1"/>
              </svg>
              GOALYTICS
            </span>
          </Link>

          {/* ── Nav links ── */}
          <nav style={{
            display:    "flex",
            alignItems: "center",
            gap:        2,
            flex:       1,
            justifyContent: "center",
            flexWrap:   "wrap",
          }}>
            {NAV_ITEMS.map(item => (
              <Link
                key={item.href}
                href={item.href}
                className={`nav-link${pathname === item.href ? " active" : ""}`}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          {/* ── Right actions ── */}
          <div style={{ display: "flex", alignItems: "center", gap: 8, flexShrink: 0 }}>
            <Link href="/user/profile" style={{ textDecoration: "none" }}>
              <button type="button" className="nav-btn nav-btn-ghost">
                <UserIcon size={13} />
                Profile
              </button>
            </Link>

            <button
              type="button"
              className="nav-btn nav-btn-logout"
              onClick={() => setShowLogout(true)}
            >
              <LogOut size={13} />
              Logout
            </button>
          </div>

        </div>
      </header>

      <LogoutModal
        isOpen={showLogout}
        onConfirm={handleLogoutConfirm}
        onCancel={() => setShowLogout(false)}
      />
    </>
  );
}