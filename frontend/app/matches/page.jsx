"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import Navbar from "@/components/NavBar";
import { fetchMatches, getToken, getUser } from "@/lib/api";

const PAGE_SIZE = 10;

function formatDate(dateString) {
  return new Date(dateString).toLocaleString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

function renderFlag(flag) {
  if (!flag) return "🏳️";
  if (flag.startsWith("http") || flag.startsWith("//")) {
    return (
      <img src={flag} alt="flag" className="w-6 h-4 object-cover rounded-sm" />
    );
  }
  return <span className="text-lg">{flag}</span>;
}

export default function Matches() {
  const router = useRouter();
  const [matches, setMatches] = useState([]);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const token = getToken();
    const user = getUser();
    if (!token || !user) {
      router.push("/login");
      return;
    }

    const loadMatches = async () => {
      try {
        setLoading(true);
        const data = await fetchMatches();
        const sorted = (data.data || []).sort(
          (a, b) => new Date(a.matchDate) - new Date(b.matchDate),
        );
        setMatches(sorted);
      } catch (err) {
        setError(err.message || "Unable to load matches");
      } finally {
        setLoading(false);
      }
    };

    loadMatches();
  }, [router]);

  const totalPages = Math.max(1, Math.ceil(matches.length / PAGE_SIZE));

  const currentMatches = useMemo(() => {
    const start = (page - 1) * PAGE_SIZE;
    return matches.slice(start, start + PAGE_SIZE);
  }, [matches, page]);

  return (
    <div className="min-h-screen bg-[#050816] text-white">
      <Navbar />
      <main className="max-w-6xl mx-auto px-6 py-10">
        <motion.section
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="mb-8"
        >
          <p className="text-sm uppercase tracking-[0.35em] text-green-400">
            Matchday
          </p>
          <h1 className="mt-3 text-4xl md:text-5xl font-bold">
            All matches in date order
          </h1>
          <p className="mt-4 text-gray-400 max-w-2xl">
            Browse every fixture with team flags, venues, and status in an easy
            paginated listing.
          </p>
        </motion.section>

        {loading ? (
          <div className="rounded-3xl border border-white/10 bg-white/5 p-12 text-center text-gray-300">
            Loading matches...
          </div>
        ) : error ? (
          <div className="rounded-3xl border border-red-500/20 bg-red-500/10 p-8 text-center text-red-300">
            {error}
          </div>
        ) : (
          <div className="space-y-6">
            <div className="overflow-x-auto rounded-3xl border border-white/10 bg-white/5">
              <table className="min-w-full divide-y divide-white/10 text-left text-sm">
                <thead className="bg-white/5 text-gray-300 uppercase text-xs tracking-[0.25em]">
                  <tr>
                    <th className="px-6 py-4">Match</th>
                    <th className="px-6 py-4">Date</th>
                    <th className="px-6 py-4">Venue</th>
                    <th className="px-6 py-4">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/10">
                  {currentMatches.map((match) => (
                    <tr
                      key={match._id}
                      className="hover:bg-white/5 transition-colors"
                    >
                      <td className="px-6 py-5">
                        <div className="flex flex-col gap-3 md:flex-row md:items-center md:gap-4">
                          <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/5">
                              {renderFlag(match.homeTeamFlag)}
                            </div>
                            <span className="font-semibold">
                              {match.homeTeam}
                            </span>
                          </div>
                          <span className="text-gray-400">vs</span>
                          <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/5">
                              {renderFlag(match.awayTeamFlag)}
                            </div>
                            <span className="font-semibold">
                              {match.awayTeam}
                            </span>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-5 text-gray-300">
                        {formatDate(match.matchDate)}
                      </td>
                      <td className="px-6 py-5 text-gray-300">
                        {match.venue}, {match.city}
                      </td>
                      <td className="px-6 py-5">
                        <span className="inline-flex rounded-full bg-green-500/10 px-3 py-1 text-sm text-green-300">
                          {match.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex flex-col gap-3 items-center justify-between rounded-3xl border border-white/10 bg-white/5 px-5 py-4 md:flex-row">
              <p className="text-sm text-gray-400">
                Showing {currentMatches.length} of {matches.length} matches
              </p>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setPage((prev) => Math.max(1, prev - 1))}
                  disabled={page === 1}
                  className="rounded-full border border-white/10 px-4 py-2 text-sm transition disabled:cursor-not-allowed disabled:opacity-40 hover:bg-white/10"
                >
                  Previous
                </button>
                <span className="text-sm text-gray-300">
                  Page {page} of {totalPages}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setPage((prev) => Math.min(totalPages, prev + 1))
                  }
                  disabled={page === totalPages}
                  className="rounded-full border border-white/10 px-4 py-2 text-sm transition disabled:cursor-not-allowed disabled:opacity-40 hover:bg-white/10"
                >
                  Next
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
