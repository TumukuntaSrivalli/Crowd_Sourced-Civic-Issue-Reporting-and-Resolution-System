"use client";

import Link from "next/link";
import { useAuth } from "@/context/AuthContext";

const ISSUE_CATEGORIES = [
  { name: "Road Damage", icon: "🚧", desc: "Potholes & cracks" },
  { name: "Garbage", icon: "🗑️", desc: "Waste & dumping" },
  { name: "Water Leakage", icon: "💧", desc: "Pipes & valves" },
  { name: "Streetlight", icon: "💡", desc: "Outages & wiring" },
  { name: "Drainage", icon: "🌊", desc: "Blockages & sewage" },
  { name: "Traffic Signals", icon: "🚦", desc: "Timing & faults" },
  { name: "Fallen Trees", icon: "🌳", desc: "Blocked paths & roads" },
  { name: "Stray Animals", icon: "🐾", desc: "Safety & rescue" },
  { name: "Public Toilets", icon: "🚻", desc: "Cleanliness & repairs" },
  { name: "Other", icon: "📌", desc: "Any other civic issue" },
];

export default function Home() {
  const { user } = useAuth();

  return (
    <main className="min-h-screen bg-slate-50 dark:bg-[#07090e] text-slate-900 dark:text-slate-100 transition-colors duration-200">
      {/* Hero Section */}
      <section className="relative overflow-hidden pt-12 pb-20 md:pt-20 md:pb-28">
        {/* Subtle Background Glows */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[350px] bg-sky-500/10 dark:bg-sky-500/15 blur-[120px] rounded-full pointer-events-none" />
        <div className="absolute top-1/3 right-1/4 w-[400px] h-[300px] bg-indigo-500/10 dark:bg-indigo-500/15 blur-[100px] rounded-full pointer-events-none" />

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-center">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 rounded-full border border-sky-300 dark:border-sky-800/80 bg-sky-100/70 dark:bg-sky-950/60 px-4 py-1.5 text-xs sm:text-sm font-semibold text-sky-800 dark:text-sky-300 shadow-sm mb-8 animate-fade-in">
            <span className="flex h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
            Report &amp; Track Local Civic Issues
          </div>

          {/* Heading */}
          <h1 className="text-4xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight max-w-5xl mx-auto leading-[1.15]">
            Empowering Citizens.{" "}
            <span className="bg-gradient-to-r from-sky-600 via-indigo-600 to-cyan-500 dark:from-sky-400 dark:via-indigo-300 dark:to-cyan-300 bg-clip-text text-transparent">
              Transforming Cities.
            </span>
          </h1>

          {/* Subtitle */}
          <p className="mt-6 text-lg sm:text-xl text-slate-600 dark:text-slate-400 max-w-2xl mx-auto leading-relaxed">
            Spot a pothole, broken streetlight, or overflowing bin? Share a photo and location pin so local teams can prioritize the problem and keep your neighborhood safe.
          </p>

          {/* CTA Buttons */}
          <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
            {!user ? (
              <>
                <Link
                  href="/register"
                  className="rounded-xl bg-gradient-to-r from-sky-600 to-indigo-600 hover:from-sky-500 hover:to-indigo-500 text-white font-semibold px-8 py-3.5 shadow-lg shadow-sky-500/25 hover:shadow-sky-500/40 hover:-translate-y-0.5 transition duration-200 flex items-center gap-2"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
                  </svg>
                  Sign up to report
                </Link>

                <Link
                  href="/login"
                  className="rounded-xl border border-slate-300 dark:border-slate-800 bg-white/90 dark:bg-slate-900/90 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200 font-semibold px-8 py-3.5 shadow-sm hover:-translate-y-0.5 transition duration-200"
                >
                  Sign In
                </Link>
              </>
            ) : (
              <>
                <Link
                  href={user.role === "citizen" ? "/complaints/new" : "/dashboard"}
                  className="rounded-xl bg-gradient-to-r from-sky-600 to-indigo-600 hover:from-sky-500 hover:to-indigo-500 text-white font-semibold px-8 py-3.5 shadow-lg shadow-sky-500/25 hover:shadow-sky-500/40 hover:-translate-y-0.5 transition duration-200 flex items-center gap-2"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
                  </svg>
                  {user.role === "citizen" ? "Report New Issue" : "Open Control Center"}
                </Link>

                <Link
                  href="/dashboard"
                  className="rounded-xl border border-slate-300 dark:border-slate-800 bg-white/90 dark:bg-slate-900/90 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200 font-semibold px-8 py-3.5 shadow-sm transition"
                >
                  Go to Dashboard
                </Link>
              </>
            )}
          </div>

          {/* Platform Capabilities & Target Metrics */}
          <div className="mt-16 max-w-5xl mx-auto">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="rounded-2xl border border-slate-200 dark:border-slate-800/80 bg-white/80 dark:bg-slate-900/60 p-6 backdrop-blur-md shadow-sm">
                <div className="text-3xl sm:text-4xl font-extrabold text-sky-600 dark:text-sky-400">0–100</div>
                <div className="mt-1 text-xs sm:text-sm font-medium text-slate-600 dark:text-slate-400">Priority Scoring Scale</div>
              </div>
              <div className="rounded-2xl border border-slate-200 dark:border-slate-800/80 bg-white/80 dark:bg-slate-900/60 p-6 backdrop-blur-md shadow-sm">
                <div className="text-3xl sm:text-4xl font-extrabold text-emerald-600 dark:text-emerald-400">24h</div>
                <div className="mt-1 text-xs sm:text-sm font-medium text-slate-600 dark:text-slate-400">Target Critical Response*</div>
              </div>
              <div className="rounded-2xl border border-slate-200 dark:border-slate-800/80 bg-white/80 dark:bg-slate-900/60 p-6 backdrop-blur-md shadow-sm">
                <div className="text-3xl sm:text-4xl font-extrabold text-indigo-600 dark:text-indigo-400">GPS</div>
                <div className="mt-1 text-xs sm:text-sm font-medium text-slate-600 dark:text-slate-400">Map-Pinned Reports</div>
              </div>
              <div className="rounded-2xl border border-slate-200 dark:border-slate-800/80 bg-white/80 dark:bg-slate-900/60 p-6 backdrop-blur-md shadow-sm">
                <div className="text-3xl sm:text-4xl font-extrabold text-amber-500">Live</div>
                <div className="mt-1 text-xs sm:text-sm font-medium text-slate-600 dark:text-slate-400">Status Updates</div>
              </div>
            </div>
            <p className="mt-3 text-[11px] text-slate-500 dark:text-slate-500">
              *24h response is an operational service target for Critical-priority complaints, not a guaranteed timeline or audited historical average.
            </p>
          </div>
        </div>
      </section>

      {/* How It Works (3 Plain Steps) */}
      <section className="py-20 border-t border-slate-200 dark:border-slate-800/80 bg-white/50 dark:bg-slate-950/40">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-xs uppercase tracking-widest font-bold text-sky-600 dark:text-sky-400">How It Works</h2>
            <p className="mt-3 text-3xl sm:text-4xl font-extrabold">From problem to fix in three simple steps</p>
            <p className="mt-4 text-slate-600 dark:text-slate-400">Built to make reporting local issues straightforward and transparent for everyone.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Step 1: Report */}
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/80 p-8 shadow-sm hover:border-sky-500/50 hover:shadow-md transition">
              <div className="flex items-center gap-3 mb-5">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-sky-50 dark:bg-sky-950/80 border border-sky-200 dark:border-sky-800 text-sky-600 dark:text-sky-400 font-extrabold text-lg">
                  1
                </div>
                <span className="text-xs uppercase tracking-wider font-bold text-sky-600 dark:text-sky-400">Step One</span>
              </div>
              <h3 className="text-xl font-bold mb-3">Report</h3>
              <p className="text-slate-600 dark:text-slate-400 leading-relaxed text-sm">
                Describe the issue, attach a photo if you have one, and pin the exact spot on the map so crews know right where to go.
              </p>
            </div>

            {/* Step 2: Track */}
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/80 p-8 shadow-sm hover:border-indigo-500/50 hover:shadow-md transition">
              <div className="flex items-center gap-3 mb-5">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 dark:bg-indigo-950/80 border border-indigo-200 dark:border-indigo-800 text-indigo-600 dark:text-indigo-400 font-extrabold text-lg">
                  2
                </div>
                <span className="text-xs uppercase tracking-wider font-bold text-indigo-600 dark:text-indigo-400">Step Two</span>
              </div>
              <h3 className="text-xl font-bold mb-3">Track</h3>
              <p className="text-slate-600 dark:text-slate-400 leading-relaxed text-sm">
                See your report&apos;s priority score (0–100), recommended department, and live progress from Pending to Assigned and In Progress.
              </p>
            </div>

            {/* Step 3: Resolved */}
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/80 p-8 shadow-sm hover:border-emerald-500/50 hover:shadow-md transition">
              <div className="flex items-center gap-3 mb-5">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 dark:bg-emerald-950/80 border border-emerald-200 dark:border-emerald-800 text-emerald-600 dark:text-emerald-400 font-extrabold text-lg">
                  3
                </div>
                <span className="text-xs uppercase tracking-wider font-bold text-emerald-600 dark:text-emerald-400">Step Three</span>
              </div>
              <h3 className="text-xl font-bold mb-3">Resolved</h3>
              <p className="text-slate-600 dark:text-slate-400 leading-relaxed text-sm">
                Once a local field team completes the work, the issue is marked Resolved and stays in your history for full accountability.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Categories Grid */}
      <section className="py-20 border-t border-slate-200 dark:border-slate-800/80">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-2xl sm:text-3xl font-extrabold">What You Can Report</h2>
            <p className="mt-2 text-slate-600 dark:text-slate-400 text-sm">Choose a category below—or pick Other for anything else affecting your neighborhood.</p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
            {ISSUE_CATEGORIES.map((cat) => (
              <div
                key={cat.name}
                className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 p-5 text-center shadow-xs hover:border-sky-500/40 hover:-translate-y-1 transition duration-200"
              >
                <div className="text-3xl mb-2">{cat.icon}</div>
                <div className="font-bold text-sm">{cat.name}</div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">{cat.desc}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-200 dark:border-slate-800 py-10 bg-white/70 dark:bg-slate-950/70">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-slate-500 dark:text-slate-400">
          <div>
            © {new Date().getFullYear()} CivicSense. Helping citizens and local teams keep neighborhoods safe and clean.
          </div>
          <div className="flex flex-wrap items-center justify-center gap-5">
            <Link href="/privacy" className="hover:text-slate-900 dark:hover:text-white transition">Privacy Policy</Link>
            <Link href="/terms" className="hover:text-slate-900 dark:hover:text-white transition">Terms of Service</Link>
            <Link href="/help" className="hover:text-slate-900 dark:hover:text-white transition">Help</Link>
            <Link href="/contact" className="hover:text-slate-900 dark:hover:text-white transition">Contact</Link>
            {user?.role === "officer" && (
              <Link href="/officer/dashboard" className="hover:text-slate-900 dark:hover:text-white transition">Officer Portal</Link>
            )}
            {user?.role === "admin" && (
              <>
                <Link href="/admin/dashboard" className="hover:text-slate-900 dark:hover:text-white transition">Admin Dashboard</Link>
                <Link href="/admin/analytics" className="hover:text-slate-900 dark:hover:text-white transition">Analytics</Link>
              </>
            )}
          </div>
        </div>
      </footer>
    </main>
  );
}
