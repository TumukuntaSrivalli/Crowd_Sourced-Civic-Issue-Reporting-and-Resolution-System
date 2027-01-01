import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Help & FAQ",
};

export default function HelpPage() {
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
            <h1 className="text-3xl font-extrabold tracking-tight">Help & FAQ</h1>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              How to report issues, track progress, and understand priority scores
            </p>
          </header>

          <section className="space-y-4 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            <div>
              <h2 className="font-bold text-slate-900 dark:text-white">How do I report a civic issue?</h2>
              <p className="mt-1">
                Sign in to your Citizen account, click <strong>Report Issue</strong>, add a clear title and
                description, optionally upload a photo, capture the GPS location on the map, and submit.
              </p>
            </div>

            <div>
              <h2 className="font-bold text-slate-900 dark:text-white">How is the Priority Score (0–100) calculated?</h2>
              <p className="mt-1">
                Every complaint is scored transparently using four weighted factors: <strong>Severity (30%)</strong>,{" "}
                <strong>Public Safety Risk (35%)</strong>, <strong>Affected People (20%)</strong>, and{" "}
                <strong>Complaint Age (15%)</strong>. Confirmed immediate hazards (like live exposed electrical wires)
                are elevated to Critical (80–100).
              </p>
            </div>

            <div>
              <h2 className="font-bold text-slate-900 dark:text-white">I forgot my password. How do I reset it?</h2>
              <p className="mt-1">
                Go to the{" "}
                <Link href="/login" className="text-sky-600 dark:text-sky-400 font-semibold hover:underline">
                  Sign In page
                </Link>{" "}
                and click <strong>Forgot password?</strong> to receive a password reset link by email.
              </p>
            </div>

            <div>
              <h2 className="font-bold text-slate-900 dark:text-white">How do municipal officers get an account?</h2>
              <p className="mt-1">
                Public registration is limited to Citizens only. Municipal officer accounts are created and approved
                exclusively by authorized city administrators.
              </p>
            </div>
          </section>
        </article>
      </div>
    </main>
  );
}
