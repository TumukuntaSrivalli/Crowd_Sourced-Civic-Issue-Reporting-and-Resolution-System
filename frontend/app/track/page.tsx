"use client";

import { useEffect, useState, Suspense } from "react";
import dynamic from "next/dynamic";
import { useSearchParams } from "next/navigation";
import EmergencyBanner from "@/components/EmergencyBanner";
import ComplaintStatusBadge from "@/components/complaint/ComplaintStatusBadge";
import PriorityBadge from "@/components/complaint/PriorityBadge";
import { useLanguage } from "@/context/LanguageContext";

const ComplaintMap = dynamic(() => import("@/components/map/ComplaintMap"), {
  ssr: false,
});

interface PublicComplaint {
  id: string;
  title: string;
  category: string;
  severity: string;
  status: "Pending" | "Assigned" | "In Progress" | "Resolved" | "Rejected";
  priorityScore?: number;
  priorityLevel?: "Critical" | "High" | "Medium" | "Low";
  recommendedDepartment?: string;
  location: { latitude: number; longitude: number } | null;
  createdAt?: string | null;
  updatedAt?: string | null;
}

const API_BASE =
  process.env.NEXT_PUBLIC_BACKEND_API_URL || "http://localhost:5000";

function TrackPageContent() {
  const searchParams = useSearchParams();
  const { t } = useLanguage();

  const [queryId, setQueryId] = useState(searchParams.get("id") || "");
  const [result, setResult] = useState<PublicComplaint | null>(null);
  const [lookupError, setLookupError] = useState("");
  const [lookingUp, setLookingUp] = useState(false);

  const [publicList, setPublicList] = useState<PublicComplaint[]>([]);
  const [loadingMap, setLoadingMap] = useState(true);

  const fetchById = async (id: string) => {
    const trimmed = id.trim();
    if (!trimmed) return;
    setLookingUp(true);
    setLookupError("");
    setResult(null);

    try {
      const res = await fetch(
        `${API_BASE}/api/v1/public/complaints/${encodeURIComponent(trimmed)}`
      );
      if (res.status === 404) {
        setLookupError(t("trackNotFound"));
        return;
      }
      if (!res.ok) {
        setLookupError(t("trackError"));
        return;
      }
      const data = await res.json();
      setResult(data.complaint || null);
    } catch {
      setLookupError(t("trackError"));
    } finally {
      setLookingUp(false);
    }
  };

  useEffect(() => {
    const initialId = searchParams.get("id");
    if (initialId) {
      setQueryId(initialId);
      fetchById(initialId);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  useEffect(() => {
    const loadPublicMap = async () => {
      try {
        const res = await fetch(`${API_BASE}/api/v1/public/complaints`);
        if (res.ok) {
          const data = await res.json();
          setPublicList(Array.isArray(data.complaints) ? data.complaints : []);
        }
      } catch {
        setPublicList([]);
      } finally {
        setLoadingMap(false);
      }
    };

    loadPublicMap();
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchById(queryId);
  };

  return (
    <>
      <EmergencyBanner />
      <main className="min-h-screen bg-slate-50 dark:bg-[#07090e] text-slate-900 dark:text-slate-100 py-10 px-4 sm:px-6 lg:px-8 transition-colors duration-200">
        <div className="mx-auto max-w-6xl space-y-8">
          {/* Header */}
          <div className="text-center max-w-2xl mx-auto">
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
              {t("trackPageTitle")}
            </h1>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
              {t("trackPageSub")}
            </p>
          </div>

          {/* Search by Complaint ID */}
          <div className="mx-auto max-w-2xl rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-sm">
            <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3">
              <input
                type="text"
                value={queryId}
                onChange={(e) => setQueryId(e.target.value)}
                placeholder={t("trackPlaceholder")}
                required
                aria-label="Complaint ID"
                className="flex-1 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 px-4 py-3 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20"
              />
              <button
                type="submit"
                disabled={lookingUp}
                className="rounded-xl bg-gradient-to-r from-sky-600 to-indigo-600 hover:from-sky-500 hover:to-indigo-500 px-6 py-3 text-sm font-semibold text-white shadow-sm transition disabled:opacity-50"
              >
                {lookingUp ? t("trackLoading") : t("trackBtn")}
              </button>
            </form>

            {lookupError && (
              <div className="mt-4 rounded-xl border border-amber-200 dark:border-amber-900/50 bg-amber-50 dark:bg-amber-950/40 p-3 text-xs text-amber-800 dark:text-amber-300">
                {lookupError}
              </div>
            )}

            {result && (
              <div className="mt-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/50 p-5 space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <span className="font-mono text-xs text-slate-500 dark:text-slate-400">
                      ID: {result.id}
                    </span>
                    <h2 className="mt-1 text-lg font-bold text-slate-900 dark:text-white">
                      {result.title}
                    </h2>
                  </div>
                  <ComplaintStatusBadge status={result.status} />
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                  <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3">
                    <span className="text-slate-500 dark:text-slate-400 block mb-1">
                      {t("trackPriority")}
                    </span>
                    <PriorityBadge
                      score={result.priorityScore}
                      level={result.priorityLevel}
                      size="sm"
                    />
                  </div>
                  <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3">
                    <span className="text-slate-500 dark:text-slate-400 block mb-1">
                      {t("trackCategory")}
                    </span>
                    <span className="font-bold text-slate-900 dark:text-slate-100">
                      {result.category}
                    </span>
                  </div>
                  <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3">
                    <span className="text-slate-500 dark:text-slate-400 block mb-1">
                      {t("trackDepartment")}
                    </span>
                    <span className="font-bold text-indigo-700 dark:text-indigo-300">
                      {result.recommendedDepartment || "—"}
                    </span>
                  </div>
                  <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3">
                    <span className="text-slate-500 dark:text-slate-400 block mb-1">
                      {t("trackReported")}
                    </span>
                    <span className="font-semibold text-slate-900 dark:text-slate-100">
                      {result.createdAt
                        ? new Date(result.createdAt).toLocaleDateString()
                        : "—"}
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Public Nearby Issues Map */}
          <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-sm space-y-4">
            <div>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                {t("trackPublicMapTitle")}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                {t("trackPublicMapSub")}
              </p>
            </div>

            {loadingMap ? (
              <div className="h-[420px] flex items-center justify-center rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/40 text-xs text-slate-500">
                {t("trackLoading")}
              </div>
            ) : publicList.length === 0 ? (
              <div className="h-[220px] flex items-center justify-center rounded-xl border border-dashed border-slate-300 dark:border-slate-800 text-xs text-slate-500">
                {t("trackNoIssues")}
              </div>
            ) : (
              <div className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800">
                <ComplaintMap complaints={publicList} />
              </div>
            )}
          </section>
        </div>
      </main>
    </>
  );
}

export default function TrackPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-[60vh] flex items-center justify-center text-sm text-slate-500">
          Loading...
        </div>
      }
    >
      <TrackPageContent />
    </Suspense>
  );
}
