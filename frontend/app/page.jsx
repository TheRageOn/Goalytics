/*
 * Landing Page
 * Public homepage showcasing Goalytics features and value proposition.
 * Includes navigation and CTA buttons directing users to login/signup.
 */

"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { Trophy, Target, BarChart3, Users, Zap } from "lucide-react";

export default function Home() {
  return (
    <div className="min-h-screen bg-[#050816] text-white overflow-hidden">
      {/* Animated background glow effect */}

      <div
        className="
absolute
top-0
left-0
w-[500px]
h-[500px]
bg-green-500/20
rounded-full
blur-[120px]
"
      ></div>

      {/* Navigation bar with login/signup links */}

      <nav
        className="
relative
z-10
flex
justify-between
items-center
px-10
py-6
"
      >
        <h1
          className="
text-3xl
font-bold
text-green-400
"
        >
          ⚽ Goalytics
        </h1>

        <div className="space-x-4">
          <Link href="/login">
            <button
              className="
px-6
py-2
border
border-green-400
rounded-full
hover:bg-green-400
hover:text-black
transition
"
            >
              Login
            </button>
          </Link>

          <Link href="/signup">
            <button
              className="
px-6
py-2
bg-green-400
text-black
rounded-full
font-semibold
hover:scale-105
transition
"
            >
              Sign Up
            </button>
          </Link>
        </div>
      </nav>

      {/* Hero section with value proposition */}

      <section
        className="
relative
z-10
grid
md:grid-cols-2
gap-10
px-10
py-20
items-center
"
      >
        <motion.div
          initial={{ opacity: 0, x: -50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8 }}
        >
          <h2
            className="
text-6xl
font-bold
leading-tight
"
          >
            Predict. Compete. Win.
          </h2>

          <p
            className="
mt-6
text-gray-300
text-lg
max-w-xl
"
          >
            Goalytics is a football prediction platform where your football
            knowledge turns into points. Predict matches, climb rankings and
            compete with fans worldwide.
          </p>

          <div className="mt-8 flex gap-4">
            <Link href="/signup">
              <button
                className="
bg-green-400
text-black
px-8
py-3
rounded-full
font-bold
"
              >
                Start Predicting
              </button>
            </Link>
          </div>
        </motion.div>

        {/* Animated football emoji */}

        <motion.div
          animate={{
            y: [0, -20, 0],
          }}
          transition={{
            repeat: Infinity,
            duration: 3,
          }}
          className="
text-[180px]
text-center
"
        >
          ⚽
        </motion.div>
      </section>

      {/* Features section */}

      <section
        className="
px-10
py-20
"
      >
        <h2
          className="
text-4xl
font-bold
text-center
"
        >
          Why Goalytics?
        </h2>

        <div
          className="
grid
md:grid-cols-4
gap-6
mt-12
"
        >
          <Feature
            icon={<Target />}
            title="Smart Predictions"
            text="Predict match winners or exact scores."
          />

          <Feature
            icon={<Trophy />}
            title="Earn Points"
            text="Correct predictions increase your score."
          />

          <Feature
            icon={<Users />}
            title="Leaderboard"
            text="Compete against other football fans."
          />

          <Feature
            icon={<BarChart3 />}
            title="Live Data"
            text="Match information powered by football APIs."
          />
        </div>
      </section>

      {/* Call-to-action section */}

      <section
        className="
py-20
text-center
"
      >
        <h2
          className="
text-4xl
font-bold
"
        >
          Ready for the next match?
        </h2>

        <p
          className="
text-gray-300
mt-4
"
        >
          Show your football knowledge.
        </p>

        <Link href="/signup">
          <button
            className="
mt-8
bg-green-400
text-black
px-10
py-3
rounded-full
font-bold
"
          >
            Join Goalytics
          </button>
        </Link>
      </section>

      <footer
        className="
text-center
py-6
text-gray-500
"
      >
        © 2026 Goalytics. Football Prediction Platform.
      </footer>
    </div>
  );
}

/* Feature card component with hover animation */
function Feature({ icon, title, text }) {
  return (
    <motion.div
      whileHover={{
        scale: 1.05,
      }}
      className="
bg-white/10
backdrop-blur-lg
p-6
rounded-2xl
border
border-white/10
"
    >
      <div className="text-green-400">{icon}</div>

      <h3
        className="
mt-4
text-xl
font-bold
"
      >
        {title}
      </h3>

      <p
        className="
text-gray-300
mt-2
"
      >
        {text}
      </p>
    </motion.div>
  );
}
