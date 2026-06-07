/*
 * Navigation Bar Component (User)
 * Displays authenticated user's navigation menu with links to main features.
 */

"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { LogOut } from "lucide-react";
import { logout } from "@/lib/api";

const navItems = [
  { label: "Dashboard", href: "/user/dashboard" },
  { label: "Groups", href: "/user/groups" },
  { label: "Matches", href: "/user/matches" },
  { label: "My Predictions", href: "/user/predictions" },
  { label: "Leaderboard", href: "/user/leaderboard" },
];

/* Combine CSS class names conditionally */
function classNames(...classes) {
  return classes.filter(Boolean).join(" ");
}

export default function NavBar() {
  const pathname = usePathname();
  const router = useRouter();

  const handleLogout = () => {
    logout();
    router.push("/login");
  };

  return (
    <header className="sticky top-0 z-30 bg-[#050816]/95 backdrop-blur-xl border-b border-white/10">
      <div className="max-w-6xl mx-auto px-6 py-4 flex flex-col md:flex-row items-center justify-between gap-4">
        <Link href="/dashboard" className="text-2xl font-bold text-green-400">
          ⚽ Goalytics
        </Link>

        <nav className="flex flex-wrap items-center gap-3">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={classNames(
                "px-4 py-2 rounded-full text-sm font-medium transition",
                pathname === item.href
                  ? "bg-green-400 text-black"
                  : "text-gray-300 hover:bg-white/10 hover:text-white",
              )}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <button
          type="button"
          onClick={handleLogout}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-green-400/30 text-green-300 hover:bg-green-400 hover:text-black transition"
        >
          <LogOut size={16} />
          Logout
        </button>
      </div>
    </header>
  );
}
