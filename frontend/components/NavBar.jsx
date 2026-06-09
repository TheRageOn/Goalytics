/*
 * Navigation Bar Component (User)
 * Displays authenticated user's navigation menu with links to main features.
 */

"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { LogOut, User as UserIcon } from "lucide-react";
import { logout } from "@/lib/api";
import LogoutModal from "@/components/LogoutModal";

const navItems = [
  { label: "Dashboard", href: "/user/dashboard" },
  { label: "Groups", href: "/user/groups" },
  { label: "Matches", href: "/user/matches" },
  { label: "My Predictions", href: "/user/predictions" },
  { label: "Leaderboard", href: "/user/leaderboard" },
];

function classNames(...classes) {
  return classes.filter(Boolean).join(" ");
}

export default function NavBar() {
  const pathname = usePathname();
  const router = useRouter();
  const [showLogoutModal, setShowLogoutModal] = useState(false);

  const handleLogoutConfirm = () => {
    logout();
    setShowLogoutModal(false);
    router.push("/login");
  };

  return (
    <>
      <header className="sticky top-0 z-30 bg-[#050816]/95 backdrop-blur-xl border-b border-white/10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-3 sm:gap-4">
          {/* Logo */}
          <Link href="/user/dashboard" className="text-xl sm:text-2xl font-bold text-green-400 flex-shrink-0">
            ⚽ Goalytics
          </Link>

          {/* Navigation items */}
          <nav className="flex flex-wrap items-center justify-center gap-2 sm:gap-3">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={classNames(
                  "px-3 sm:px-4 py-2 rounded-full text-xs sm:text-sm font-medium transition",
                  pathname === item.href
                    ? "bg-green-400 text-black"
                    : "text-gray-300 hover:bg-white/10 hover:text-white",
                )}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          {/* Right actions */}
          <div className="flex items-center gap-2 sm:gap-3">
            <Link href="/user/profile">
              <button
                type="button"
                className="inline-flex items-center justify-center gap-2 px-3 sm:px-4 py-2 rounded-full border border-indigo-400/30 text-indigo-300 hover:bg-indigo-400/20 hover:border-indigo-400/50 transition"
                title="View profile"
              >
                <UserIcon size={16} className="hidden sm:block" />
                <span className="text-xs sm:text-sm font-medium">Profile</span>
              </button>
            </Link>

            <button
              type="button"
              onClick={() => setShowLogoutModal(true)}
              className="inline-flex items-center gap-2 px-3 sm:px-4 py-2 rounded-full border border-green-400/30 text-green-300 hover:bg-green-400 hover:text-black transition"
            >
              <LogOut size={16} />
              <span className="text-xs sm:text-sm font-medium">Logout</span>
            </button>
          </div>
        </div>
      </header>

      <LogoutModal
        isOpen={showLogoutModal}
        onConfirm={handleLogoutConfirm}
        onCancel={() => setShowLogoutModal(false)}
      />
    </>
  );
}
