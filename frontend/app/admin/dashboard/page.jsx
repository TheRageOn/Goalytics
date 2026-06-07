/*
 * Admin Dashboard Page
 * Displays admin overview with stats and quick actions.
 * Verifies admin role and protects route from unauthorized access.
 */

"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Trophy, ShieldCheck, Users2, LayoutGrid } from "lucide-react";
import { getToken, getUser } from "@/lib/api";

export default function AdminDashboard() {
  const router = useRouter();
  const [admin, setAdmin] = useState(null);

  useEffect(() => {
    const token = getToken();
    const user = getUser();

    /* Verify admin authentication and role */
    if (!token || !user || user.role !== "Admin") {
      router.push("/login");
      return;
    }

    setAdmin(user);
  }, [router]);

  if (!admin) {
    return (
      <div className="min-h-[calc(100vh-120px)] flex items-center justify-center text-white">
        Loading admin dashboard…
      </div>
    );
  }

  return (
    <div className="space-y-10">
      <section className="space-y-3">
        <p className="text-sm uppercase tracking-[0.35em] text-green-400">
          Admin Control
        </p>
        <h1 className="text-4xl md:text-5xl font-bold">Admin Dashboard</h1>
        <p className="text-gray-400 max-w-2xl">
          Manage matches, monitor system activity and keep user data secure from
          one central place.
        </p>
      </section>

      <div className="grid gap-6 md:grid-cols-3">
        <div className="rounded-3xl border border-white/10 bg-white/5 p-6 shadow-xl shadow-black/10">
          <div className="flex items-center gap-3 mb-4 text-green-300">
            <ShieldCheck size={24} />
            <div>
              <p className="text-sm uppercase tracking-[0.3em] text-gray-400">
                Access
              </p>
              <h2 className="text-2xl font-semibold">Admin mode</h2>
            </div>
          </div>
          <p className="text-gray-300">
            Signed in as {admin.name} ({admin.email}).
          </p>
        </div>

        <div className="rounded-3xl border border-white/10 bg-white/5 p-6 shadow-xl shadow-black/10">
          <div className="flex items-center gap-3 mb-4 text-green-300">
            <Trophy size={24} />
            <div>
              <p className="text-sm uppercase tracking-[0.3em] text-gray-400">
                Performance
              </p>
              <h2 className="text-2xl font-semibold">24/7 uptime</h2>
            </div>
          </div>
          <p className="text-gray-300">
            Monitor prediction activity and keep the platform running smoothly.
          </p>
        </div>

        <div className="rounded-3xl border border-white/10 bg-white/5 p-6 shadow-xl shadow-black/10">
          <div className="flex items-center gap-3 mb-4 text-green-300">
            <Users2 size={24} />
            <div>
              <p className="text-sm uppercase tracking-[0.3em] text-gray-400">
                Users
              </p>
              <h2 className="text-2xl font-semibold">Role control</h2>
            </div>
          </div>
          <p className="text-gray-300">
            Create, suspend or review user accounts from the Users section.
          </p>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <div className="rounded-3xl border border-white/10 bg-white/5 p-6">
          <div className="flex items-center gap-3 mb-4 text-green-300">
            <LayoutGrid size={24} />
            <div>
              <p className="text-sm uppercase tracking-[0.3em] text-gray-400">
                Quick actions
              </p>
              <h2 className="text-2xl font-semibold">Matches & users</h2>
            </div>
          </div>
          <ul className="space-y-3 text-gray-300">
            <li>• View and edit match schedule</li>
            <li>• Control match stage and status</li>
            <li>• Review prediction rules and scoring</li>
          </ul>
        </div>

        <div className="rounded-3xl border border-white/10 bg-white/5 p-6">
          <div className="flex items-center gap-3 mb-4 text-green-300">
            <Users2 size={24} />
            <div>
              <p className="text-sm uppercase tracking-[0.3em] text-gray-400">
                Admin task
              </p>
              <h2 className="text-2xl font-semibold">User operations</h2>
            </div>
          </div>
          <p className="text-gray-300">
            Use the Users page to create new administrator or member accounts,
            and keep the community safe.
          </p>
        </div>
      </div>
    </div>
  );
}
