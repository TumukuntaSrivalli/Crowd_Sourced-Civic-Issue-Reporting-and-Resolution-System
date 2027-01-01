import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Contact & Support",
};

export default function ContactPage() {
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
            <h1 className="text-3xl font-extrabold tracking-tight">Contact & Support</h1>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Get help with CivicSense, account requests, or privacy inquiries
            </p>
          </header>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 p-5">
              <h2 className="font-bold text-slate-900 dark:text-white mb-1">General Support</h2>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                Questions about submitting or tracking civic issue reports.
              </p>
              <a
                href="mailto:support@civicsense.local"
                className="mt-3 inline-block text-xs font-semibold text-sky-600 dark:text-sky-400 hover:underline"
              >
                support@civicsense.local
              </a>
            </div>

            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 p-5">
              <h2 className="font-bold text-slate-900 dark:text-white mb-1">Privacy & Data Requests</h2>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                Request account deletion or a copy of your personal data.
              </p>
              <a
                href="mailto:privacy@civicsense.local"
                className="mt-3 inline-block text-xs font-semibold text-sky-600 dark:text-sky-400 hover:underline"
              >
                privacy@civicsense.local
              </a>
            </div>
          </div>

          <div className="rounded-xl border border-amber-200 dark:border-amber-900/50 bg-amber-50/70 dark:bg-amber-950/30 p-4 text-xs text-amber-800 dark:text-amber-300">
            <strong>Emergency Notice:</strong> CivicSense is not an emergency dispatch hotline. For immediate threats to
            life, fire, electrical shock, or severe accidents, contact your local emergency services directly.
          </div>

          <p className="text-xs text-slate-500 dark:text-slate-400">
            Before reaching out, you may also find quick answers on our{" "}
            <Link href="/help" className="text-sky-600 dark:text-sky-400 font-semibold hover:underline">
              Help & FAQ page
            </Link>
            .
          </p>
        </article>
      </div>
    </main>
  );
}
