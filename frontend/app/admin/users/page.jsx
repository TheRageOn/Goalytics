"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getToken, getUser } from "@/lib/api";

export default function AdminUsers() {
  const router = useRouter();
  const [admin, setAdmin] = useState(null);

  useEffect(() => {
    const token = getToken();
    const user = getUser();
    if (!token || !user || user.role !== "Admin") {
      router.push("/login");
      return;
    }
    setAdmin(user);
  }, [router]);

  if (!admin) {
    return (
      <div className="min-h-[calc(100vh-120px)] flex items-center justify-center text-white">
        Loading user management…
      </div>
    );
  }

  return (
    <div className="space-y-10">
      <section className="space-y-3">
        <p className="text-sm uppercase tracking-[0.35em] text-green-400">
          Team Management
        </p>
        <h1 className="text-4xl md:text-5xl font-bold">User Administration</h1>
        <p className="text-gray-400 max-w-2xl">
          Manage user accounts, review roles and keep platform access under
          control.
        </p>
      </section>

      <div className="rounded-3xl border border-white/10 bg-white/5 p-8 shadow-xl shadow-black/10">
        <div className="flex flex-col gap-5">
          <div className="space-y-2">
            <h2 className="text-xl font-semibold">Pending user operations</h2>
            <p className="text-gray-400">
              This page will display user accounts, role assignments and admin
              controls.
            </p>
          </div>

          <div className="rounded-3xl border border-dashed border-white/10 bg-[#0f1729] p-6 text-center">
            <p className="text-gray-300">No user list API is configured yet.</p>
            <p className="text-sm text-gray-500">
              Implement this section once user management endpoints are
              available.
            </p>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="rounded-3xl border border-white/10 bg-white/5 p-5">
              <h3 className="text-lg font-semibold">Create accounts</h3>
              <p className="mt-2 text-gray-400">
                Add new Admin and User roles with dedicated onboarding flows.
              </p>
            </div>
            <div className="rounded-3xl border border-white/10 bg-white/5 p-5">
              <h3 className="text-lg font-semibold">Audit activity</h3>
              <p className="mt-2 text-gray-400">
                Keep track of pending access requests, role changes and login
                history.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
