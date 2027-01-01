"use client";

import { useLanguage } from "@/context/LanguageContext";

export default function EmergencyBanner() {
  const { t } = useLanguage();

  return (
    <div
      role="alert"
      className="border-b border-rose-300 dark:border-rose-900/70 bg-rose-50 dark:bg-rose-950/60 text-rose-900 dark:text-rose-200"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-2.5 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-xs sm:text-sm text-center">
        <span className="font-bold flex items-center gap-1.5">
          <span aria-hidden="true">🚨</span>
          {t("emergencyTitle")}
        </span>
        <span className="text-rose-800 dark:text-rose-300">
          {t("emergencyBody")}
        </span>
        <a
          href="tel:112"
          className="inline-flex items-center rounded-md bg-rose-600 hover:bg-rose-700 text-white font-bold px-2.5 py-0.5 text-xs transition"
        >
          Call 112
        </a>
      </div>
    </div>
  );
}
