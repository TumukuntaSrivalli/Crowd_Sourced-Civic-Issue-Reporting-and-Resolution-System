"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { useLanguage } from "@/context/LanguageContext";
import EmergencyBanner from "@/components/EmergencyBanner";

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
  const { t } = useLanguage();
  const router = useRouter();
  const [trackingId, setTrackingId] = useState("");

  const handleTrackSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const id = trackingId.trim();
    if (id) {
      router.push(`/track?id=${encodeURIComponent(id)}`);
    } else {
      router.push("/track");
    }
  };

  return (
    <main className="min-h-screen bg-slate-50 dark:bg-[#07090e] text-slate-900 dark:text-slate-100 transition-colors duration-200">
      {/* Emergency Warning Banner (112 in India) */}
      <EmergencyBanner />

      {/* Hero Section */}
      <section className="relative overflow-hidden pt-12 pb-20 md:pt-20 md:pb-24">
        {/* Subtle Background Glows */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[350px] bg-sky-500/10 dark:bg-sky-500/15 blur-[120px] rounded-full pointer-events-none" />
        <div className="absolute top-1/3 right-1/4 w-[400px] h-[300px] bg-indigo-500/10 dark:bg-indigo-500/15 blur-[100px] rounded-full pointer-events-none" />

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-center">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 rounded-full border border-sky-300 dark:border-sky-800/80 bg-sky-100/70 dark:bg-sky-950/60 px-4 py-1.5 text-xs sm:text-sm font-semibold text-sky-800 dark:text-sky-300 shadow-sm mb-8 animate-fade-in">
            <span className="flex h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
            {t("heroBadge")}
          </div>

          {/* Heading */}
          <h1 className="text-4xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight max-w-5xl mx-auto leading-[1.15]">
            {t("heroTitle1")}{" "}
            <span className="bg-gradient-to-r from-sky-600 via-indigo-600 to-cyan-500 dark:from-sky-400 dark:via-indigo-300 dark:to-cyan-300 bg-clip-text text-transparent">
              {t("heroTitle2")}
            </span>
          </h1>

          {/* Subtitle */}
          <p className="mt-6 text-lg sm:text-xl text-slate-600 dark:text-slate-400 max-w-2xl mx-auto leading-relaxed">
            {t("heroSubtitle")}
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
                  {t("ctaSignUp")}
                </Link>

                <Link
                  href="/login"
                  className="rounded-xl border border-slate-300 dark:border-slate-800 bg-white/90 dark:bg-slate-900/90 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200 font-semibold px-8 py-3.5 shadow-sm hover:-translate-y-0.5 transition duration-200"
                >
                  {t("ctaSignIn")}
                </Link>

                <Link
                  href="/track"
                  className="rounded-xl border border-sky-300 dark:border-sky-800 bg-sky-50/80 dark:bg-sky-950/50 hover:bg-sky-100 dark:hover:bg-sky-900/60 text-sky-700 dark:text-sky-300 font-semibold px-8 py-3.5 shadow-sm transition"
                >
                  {t("ctaTrack")}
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
                  {user.role === "citizen" ? t("ctaReportNew") : t("ctaOpenControl")}
                </Link>

                <Link
                  href="/track"
                  className="rounded-xl border border-sky-300 dark:border-sky-800 bg-sky-50/80 dark:bg-sky-950/50 hover:bg-sky-100 dark:hover:bg-sky-900/60 text-sky-700 dark:text-sky-300 font-semibold px-8 py-3.5 shadow-sm transition"
                >
                  {t("ctaTrack")}
                </Link>

                <Link
                  href="/dashboard"
                  className="rounded-xl border border-slate-300 dark:border-slate-800 bg-white/90 dark:bg-slate-900/90 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200 font-semibold px-8 py-3.5 shadow-sm transition"
                >
                  {t("ctaDashboard")}
                </Link>
              </>
            )}
          </div>

          {/* Platform Capabilities & Target Metrics */}
          <div className="mt-16 max-w-5xl mx-auto">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="rounded-2xl border border-slate-200 dark:border-slate-800/80 bg-white/80 dark:bg-slate-900/60 p-6 backdrop-blur-md shadow-sm">
                <div className="text-3xl sm:text-4xl font-extrabold text-sky-600 dark:text-sky-400">0–100</div>
                <div className="mt-1 text-xs sm:text-sm font-medium text-slate-600 dark:text-slate-400">{t("metricScale")}</div>
              </div>
              <div className="rounded-2xl border border-slate-200 dark:border-slate-800/80 bg-white/80 dark:bg-slate-900/60 p-6 backdrop-blur-md shadow-sm">
                <div className="text-3xl sm:text-4xl font-extrabold text-emerald-600 dark:text-emerald-400">24h</div>
                <div className="mt-1 text-xs sm:text-sm font-medium text-slate-600 dark:text-slate-400">{t("metricTarget")}</div>
              </div>
              <div className="rounded-2xl border border-slate-200 dark:border-slate-800/80 bg-white/80 dark:bg-slate-900/60 p-6 backdrop-blur-md shadow-sm">
                <div className="text-3xl sm:text-4xl font-extrabold text-indigo-600 dark:text-indigo-400">GPS</div>
                <div className="mt-1 text-xs sm:text-sm font-medium text-slate-600 dark:text-slate-400">{t("metricGps")}</div>
              </div>
              <div className="rounded-2xl border border-slate-200 dark:border-slate-800/80 bg-white/80 dark:bg-slate-900/60 p-6 backdrop-blur-md shadow-sm">
                <div className="text-3xl sm:text-4xl font-extrabold text-amber-500">Live</div>
                <div className="mt-1 text-xs sm:text-sm font-medium text-slate-600 dark:text-slate-400">{t("metricLive")}</div>
              </div>
            </div>
            <p className="mt-3 text-[11px] text-slate-500 dark:text-slate-500">
              {t("metricNote")}
            </p>
          </div>
        </div>
      </section>

      {/* Public Tracking & Nearby Map Lookup Bar */}
      <section className="py-12 border-t border-slate-200 dark:border-slate-800/80 bg-sky-50/40 dark:bg-sky-950/20">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-2xl sm:text-3xl font-extrabold">
            {t("trackHomeHeading")}
          </h2>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
            {t("trackHomeSub")}
          </p>

          <form
            onSubmit={handleTrackSubmit}
            className="mt-6 flex flex-col sm:flex-row items-stretch sm:items-center gap-3 max-w-2xl mx-auto"
          >
            <input
              type="text"
              value={trackingId}
              onChange={(e) => setTrackingId(e.target.value)}
              placeholder={t("trackPlaceholder")}
              aria-label="Complaint ID"
              className="flex-1 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 py-3 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20"
            />
            <button
              type="submit"
              className="rounded-xl bg-sky-600 hover:bg-sky-500 px-6 py-3 text-sm font-semibold text-white shadow-sm transition"
            >
              {t("trackBtn")}
            </button>
            <Link
              href="/track"
              className="rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 px-5 py-3 text-sm font-semibold text-slate-800 dark:text-slate-200 transition text-center"
            >
              {t("trackViewMap")}
            </Link>
          </form>
        </div>
      </section>

      {/* How It Works (3 Plain Steps) */}
      <section className="py-20 border-t border-slate-200 dark:border-slate-800/80 bg-white/50 dark:bg-slate-950/40">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-xs uppercase tracking-widest font-bold text-sky-600 dark:text-sky-400">{t("howTitle")}</h2>
            <p className="mt-3 text-3xl sm:text-4xl font-extrabold">{t("howHeading")}</p>
            <p className="mt-4 text-slate-600 dark:text-slate-400">{t("howSub")}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/80 p-8 shadow-sm hover:border-sky-500/50 hover:shadow-md transition">
              <div className="flex items-center gap-3 mb-5">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-sky-50 dark:bg-sky-950/80 border border-sky-200 dark:border-sky-800 text-sky-600 dark:text-sky-400 font-extrabold text-lg">
                  1
                </div>
                <span className="text-xs uppercase tracking-wider font-bold text-sky-600 dark:text-sky-400">{t("stepOne")}</span>
              </div>
              <h3 className="text-xl font-bold mb-3">{t("stepOneTitle")}</h3>
              <p className="text-slate-600 dark:text-slate-400 leading-relaxed text-sm">
                {t("stepOneDesc")}
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/80 p-8 shadow-sm hover:border-indigo-500/50 hover:shadow-md transition">
              <div className="flex items-center gap-3 mb-5">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 dark:bg-indigo-950/80 border border-indigo-200 dark:border-indigo-800 text-indigo-600 dark:text-indigo-400 font-extrabold text-lg">
                  2
                </div>
                <span className="text-xs uppercase tracking-wider font-bold text-indigo-600 dark:text-indigo-400">{t("stepTwo")}</span>
              </div>
              <h3 className="text-xl font-bold mb-3">{t("stepTwoTitle")}</h3>
              <p className="text-slate-600 dark:text-slate-400 leading-relaxed text-sm">
                {t("stepTwoDesc")}
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/80 p-8 shadow-sm hover:border-emerald-500/50 hover:shadow-md transition">
              <div className="flex items-center gap-3 mb-5">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 dark:bg-emerald-950/80 border border-emerald-200 dark:border-emerald-800 text-emerald-600 dark:text-emerald-400 font-extrabold text-lg">
                  3
                </div>
                <span className="text-xs uppercase tracking-wider font-bold text-emerald-600 dark:text-emerald-400">{t("stepThree")}</span>
              </div>
              <h3 className="text-xl font-bold mb-3">{t("stepThreeTitle")}</h3>
              <p className="text-slate-600 dark:text-slate-400 leading-relaxed text-sm">
                {t("stepThreeDesc")}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Categories Grid */}
      <section className="py-20 border-t border-slate-200 dark:border-slate-800/80">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-2xl sm:text-3xl font-extrabold">{t("catHeading")}</h2>
            <p className="mt-2 text-slate-600 dark:text-slate-400 text-sm">{t("catSub")}</p>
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
            © {new Date().getFullYear()} CivicSense. {t("footerTagline")}
          </div>
          <div className="flex flex-wrap items-center justify-center gap-5">
            <Link href="/track" className="hover:text-slate-900 dark:hover:text-white transition">{t("navTrack")}</Link>
            <Link href="/privacy" className="hover:text-slate-900 dark:hover:text-white transition">{t("footerPrivacy")}</Link>
            <Link href="/terms" className="hover:text-slate-900 dark:hover:text-white transition">{t("footerTerms")}</Link>
            <Link href="/help" className="hover:text-slate-900 dark:hover:text-white transition">{t("footerHelp")}</Link>
            <Link href="/contact" className="hover:text-slate-900 dark:hover:text-white transition">{t("footerContact")}</Link>
            {user?.role === "officer" && (
              <Link href="/officer/dashboard" className="hover:text-slate-900 dark:hover:text-white transition">{t("navOfficer")}</Link>
            )}
            {user?.role === "admin" && (
              <>
                <Link href="/admin/dashboard" className="hover:text-slate-900 dark:hover:text-white transition">{t("navAdmin")}</Link>
                <Link href="/admin/analytics" className="hover:text-slate-900 dark:hover:text-white transition">{t("navAnalytics")}</Link>
              </>
            )}
          </div>
        </div>
      </footer>
    </main>
  );
}
