import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Privacy Policy",
};

export default function PrivacyPolicyPage() {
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
            <h1 className="text-3xl font-extrabold tracking-tight">Privacy Policy</h1>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Effective Date: {new Date().getFullYear()} • CivicSense Platform
            </p>
          </header>

          <section className="space-y-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">1. Information We Collect</h2>
            <p>
              When you register and submit civic issue reports on CivicSense, we collect your name, email address,
              issue descriptions, uploaded photographic evidence, and GPS coordinates of the reported issue so municipal
              teams can locate and resolve hazards.
            </p>
          </section>

          <section className="space-y-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">2. How We Use Your Information</h2>
            <ul className="list-disc pl-5 space-y-1">
              <li>To authenticate your account and protect access to your submissions.</li>
              <li>To classify complaints, calculate priority scores (0–100), and recommend the appropriate municipal department.</li>
              <li>To display your complaint status updates (`Pending`, `Assigned`, `In Progress`, `Resolved`).</li>
              <li>To send account-related emails such as password reset links via Firebase Authentication.</li>
            </ul>
          </section>

          <section className="space-y-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">3. Data Storage & Security</h2>
            <p>
              Account credentials are managed by Firebase Authentication. Complaint records and user profiles are stored
              in Google Cloud Firestore. Role-based access controls restrict administrative dashboards and analytics to
              authorized municipal staff.
            </p>
          </section>

          <section className="space-y-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">4. Your Choices</h2>
            <p>
              You may review, edit, or delete your own complaints from your dashboard at any time. To request account or
              data deletion, please reach out through our{" "}
              <Link href="/contact" className="text-sky-600 dark:text-sky-400 font-semibold hover:underline">
                Contact page
              </Link>
              .
            </p>
          </section>
        </article>
      </div>
    </main>
  );
}
