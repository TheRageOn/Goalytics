"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import Navbar from "@/components/NavBar";
import { fetchGroups, getToken, getUser } from "@/lib/api";

function renderFlag(flag) {
  if (!flag) return "🏳️";
  if (flag.startsWith("http") || flag.startsWith("//")) {
    return (
      <img src={flag} alt="flag" className="w-6 h-4 object-cover rounded-sm" />
    );
  }
  return <span className="text-lg">{flag}</span>;
}

export default function Groups() {
  const router = useRouter();
  const [groups, setGroups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const token = getToken();
    const user = getUser();
    if (!token || !user) {
      router.push("/login");
      return;
    }

    const loadGroups = async () => {
      try {
        setLoading(true);
        const data = await fetchGroups();
        setGroups(data.data || []);
      } catch (err) {
        setError(err.message || "Unable to load groups");
      } finally {
        setLoading(false);
      }
    };

    loadGroups();
  }, [router]);

  return (
    <div className="min-h-screen bg-[#050816] text-white">
      <Navbar />
      <main className="max-w-6xl mx-auto px-6 py-10">
        <motion.section
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="mb-10"
        >
          <p className="text-sm uppercase tracking-[0.35em] text-green-400">
            Group Stage
          </p>
          <h1 className="mt-3 text-4xl md:text-5xl font-bold">
            Group teams and standings view
          </h1>
          <p className="mt-4 text-gray-400 max-w-2xl">
            Browse all World Cup groups and the teams in each group, with clean
            flags and team layout.
          </p>
        </motion.section>

        {loading ? (
          <div className="rounded-3xl border border-white/10 bg-white/5 p-12 text-center text-gray-300">
            Loading groups...
          </div>
        ) : error ? (
          <div className="rounded-3xl border border-red-500/20 bg-red-500/10 p-8 text-center text-red-300">
            {error}
          </div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
            {groups.map((group) => (
              <div
                key={group.group}
                className="rounded-3xl border border-white/10 bg-white/5 p-5 shadow-xl shadow-black/10"
              >
                <div className="mb-5">
                  <p className="text-xs text-green-400 uppercase tracking-[0.35em]">
                    Group
                  </p>
                  <h2 className="text-2xl font-bold mt-2">{group.group}</h2>
                </div>
                <div className="space-y-3">
                  {group.teams.map((team) => (
                    <div
                      key={team.name}
                      className="flex items-center gap-3 rounded-2xl border border-white/10 bg-[#0f1227] p-3"
                    >
                      <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/5">
                        {renderFlag(team.flag)}
                      </div>
                      <span className="font-medium text-gray-100">
                        {team.name}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
