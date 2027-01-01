import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Terms of Service",
};

export default function TermsPage() {
  return (
    <main className="min-h-screen bg-slate-50 dark:bg-[#07090e] text-slate-900 dark:text-slate-100 py-12 px-4 sm:px-6 lg:px-8 transition-colors duration-200">
      <div className="mx-auto max-w-3xl">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-600 dark:text-sky-400 hover:underline mb-6"
        >
          ← Back to Home
        </Link>

        <article className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 shadow-sm space-y-6">
          <header className="border-b border-slate-200 dark:border-slate-800 pb-4">
            <h1 className="text-3xl font-extrabold tracking-tight">Terms of Service</h1>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Effective Date: {new Date().getFullYear()} • CivicSense Platform
            </p>
          </header>

          <section className="space-y-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">1. Purpose of the Platform</h2>
            <p>
              CivicSense enables citizens to report non-emergency municipal issues (such as potholes, garbage dumps,
              water leaks, streetlight outages, and drainage blockages). For life-threatening emergencies, always call
              your local emergency services immediately.
            </p>
          </section>

          <section className="space-y-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">2. Accounts & Roles</h2>
            <p>
              All self-registered accounts are created as Citizen accounts. Municipal Officer and Administrator roles are
              restricted to authorized personnel provisioned by city administrators. Attempting to bypass access
              controls or tamper with priority scores is strictly prohibited.
            </p>
          </section>

          <section className="space-y-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">3. Acceptable Use</h2>
            <p>
              Users agree to submit accurate descriptions, truthful location data, and appropriate photographic
              evidence. Spam, abusive content, or intentionally false hazard reports may be removed and lead to
              account suspension.
            </p>
          </section>

          <section className="space-y-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">4. Automated Triage Disclaimer</h2>
            <p>
              AI classification and priority scores (0–100) are decision-support tools designed to assist municipal
              staff. Response timelines (such as the 24-hour target for Critical issues) are operational goals, not
              legally binding guarantees.
            </p>
          </section>
        </article>
      </div>
    </main>
  );
}
