"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { getAllComplaints, refreshAllComplaintsPriority } from "@/services/complaintService";
import { Complaint } from "@/types/complaint";
import { useAuth } from "@/context/AuthContext";
import { isAdmin } from "@/utils/roleGuard";
import ComplaintCard from "@/components/complaint/ComplaintCard";

const ComplaintMap = dynamic(() => import("@/components/map/ComplaintMap"), {
  ssr: false,
});

export default function AdminDashboard() {
  const [complaints, setComplaints] = useState<(Complaint & { id: string })[]>([]);
  const [loading, setLoading] = useState(true);
  const [recalculating, setRecalculating] = useState(false);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [severityFilter, setSeverityFilter] = useState("All");
  const [priorityFilter, setPriorityFilter] = useState("All");

  const { user, loading: authLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      router.replace("/login");
      return;
    }
    if (!isAdmin(user.role)) {
      router.replace("/dashboard");
    }
  }, [user, authLoading, router]);

  const loadComplaints = async () => {
    try {
      const data = await getAllComplaints();
      setComplaints(data as (Complaint & { id: string })[]);
    } catch (error) {
      console.error("Error loading admin complaints:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (authLoading || !user || !isAdmin(user.role)) return;
    loadComplaints();
  }, [user, authLoading]);

  const handleRecalculatePriorities = async () => {
    try {
      setRecalculating(true);
      const res = await refreshAllComplaintsPriority();
      alert(`Priority scores refreshed for ${res.updated} open complaints.`);
      await loadComplaints();
    } catch (err: any) {
      console.error("Failed to refresh priorities:", err);
      alert("Recalculation error: " + (err.message || "Failed to update priorities"));
    } finally {
      setRecalculating(false);
    }
  };

  const filteredComplaints = complaints.filter((c) => {
    const matchesSearch =
      (c.title || "").toLowerCase().includes(search.toLowerCase()) ||
      (c.description || "").toLowerCase().includes(search.toLowerCase()) ||
      (c.recommendedDepartment || "").toLowerCase().includes(search.toLowerCase());

    const matchesStatus = statusFilter === "All" || c.status === statusFilter;
    const matchesCategory = categoryFilter === "All" || c.category === categoryFilter;
    const matchesSeverity = severityFilter === "All" || c.severity === severityFilter;

    let matchesPriority = true;
    if (priorityFilter === "Needs Review") {
      matchesPriority = Boolean(c.priorityNeedsReview);
    } else if (priorityFilter !== "All") {
      matchesPriority = c.priorityLevel === priorityFilter;
    }

    return matchesSearch && matchesStatus && matchesCategory && matchesSeverity && matchesPriority;
  });

  const sortedComplaints = [...filteredComplaints].sort(
    (a, b) => (b.priorityScore || 0) - (a.priorityScore || 0)
  );

  const total = complaints.length;
  const criticalPriority = complaints.filter((c) => c.priorityLevel === "Critical" || (c.priorityScore || 0) >= 80).length;
  const highPriority = complaints.filter((c) => c.priorityLevel === "High" || ((c.priorityScore || 0) >= 60 && (c.priorityScore || 0) < 80)).length;
  const pending = complaints.filter((c) => c.status === "Pending").length;
  const inProgress = complaints.filter((c) => c.status === "In Progress" || c.status === "Assigned").length;
  const resolved = complaints.filter((c) => c.status === "Resolved").length;

  if (authLoading || !user || !isAdmin(user.role) || loading) {
    return (
      <main className="min-h-[80vh] flex items-center justify-center p-8 bg-slate-50 dark:bg-[#07090e]">
        <div className="flex flex-col items-center gap-3 text-slate-600 dark:text-slate-400">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-sky-500 border-t-transparent" />
          <p className="font-medium text-sm">
            {!authLoading && !user
              ? "Redirecting to sign in..."
              : !authLoading && user && !isAdmin(user.role)
              ? "Unauthorized — redirecting..."
              : "Loading Municipal Admin Control..."}
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-50 dark:bg-[#07090e] text-slate-900 dark:text-slate-100 py-10 px-4 sm:px-6 lg:px-8 transition-colors duration-200">
      <div className="mx-auto max-w-7xl space-y-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-md bg-indigo-100 dark:bg-indigo-950/70 border border-indigo-300 dark:border-indigo-800/80 px-2.5 py-0.5 text-xs font-semibold text-indigo-800 dark:text-indigo-300 mb-2">
              Municipal Admin Portal
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
              Command & Dispatch Center
            </h1>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              Review citizen grievances prioritized by AI risk score (0–100), dispatch officers, and monitor municipal resolution.
            </p>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <button
              onClick={handleRecalculatePriorities}
              disabled={recalculating}
              className="rounded-xl border border-sky-300 dark:border-sky-800 bg-sky-50 dark:bg-sky-950/60 hover:bg-sky-100 dark:hover:bg-sky-900 text-sky-800 dark:text-sky-300 font-semibold text-xs px-3.5 py-2.5 transition flex items-center gap-1.5 shadow-xs disabled:opacity-50"
              title="Recalculate age component and priority scores for all open complaints"
            >
              <span>{recalculating ? "⏳" : "⚡"}</span>
              {recalculating ? "Recalculating..." : "Refresh Priorities"}
            </button>

            <Link
              href="/admin/analytics"
              className="rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white font-semibold text-xs px-4 py-2.5 shadow-sm transition flex items-center gap-1.5"
            >
              <span>📊</span> Municipal Analytics Hub
            </Link>
          </div>
        </div>

        {/* Top Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-6 gap-3">
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-xs">
            <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase">Total</span>
            <div className="text-2xl font-bold mt-1">{total}</div>
          </div>
          <div className="rounded-xl border border-rose-300 dark:border-rose-900/60 bg-rose-50/70 dark:bg-rose-950/30 p-4 shadow-xs ring-1 ring-rose-500/20">
            <span className="text-[11px] font-semibold text-rose-800 dark:text-rose-400 uppercase flex items-center gap-1">
              <span>⚡</span> Critical (80-100)
            </span>
            <div className="text-2xl font-extrabold mt-1 text-rose-600 dark:text-rose-400">{criticalPriority}</div>
          </div>
          <div className="rounded-xl border border-amber-300 dark:border-amber-900/60 bg-amber-50/70 dark:bg-amber-950/30 p-4 shadow-xs">
            <span className="text-[11px] font-semibold text-amber-800 dark:text-amber-400 uppercase flex items-center gap-1">
              <span>▲</span> High (60-79)
            </span>
            <div className="text-2xl font-extrabold mt-1 text-amber-600 dark:text-amber-400">{highPriority}</div>
          </div>
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-xs">
            <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase">Pending</span>
            <div className="text-2xl font-bold mt-1 text-amber-600 dark:text-amber-400">{pending}</div>
          </div>
          <div className="rounded-xl border border-sky-200 dark:border-sky-900/40 bg-sky-50/50 dark:bg-sky-950/20 p-4 shadow-xs">
            <span className="text-[11px] font-semibold text-sky-700 dark:text-sky-400 uppercase">In Progress</span>
            <div className="text-2xl font-bold mt-1 text-sky-600 dark:text-sky-400">{inProgress}</div>
          </div>
          <div className="rounded-xl border border-emerald-200 dark:border-emerald-900/40 bg-emerald-50/50 dark:bg-emerald-950/20 p-4 shadow-xs">
            <span className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-400 uppercase">Resolved</span>
            <div className="text-2xl font-bold mt-1 text-emerald-600 dark:text-emerald-400">{resolved}</div>
          </div>
        </div>

        {/* Live Complaint Map Section */}
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <span>🗺️</span> Live Geotagged Complaint Map
            </h2>
            <span className="text-xs text-slate-500">Interactive OpenStreetMap Layer</span>
          </div>
          <div className="h-96 w-full rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800">
            <ComplaintMap complaints={complaints} />
          </div>
        </div>

        {/* Filters Bar */}
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-xs">
          <h2 className="text-sm font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-4">
            Filter & Search Registry
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            <input
              type="text"
              placeholder="Search title, description, department..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 px-4 py-2.5 text-xs text-slate-900 dark:text-slate-100 outline-none focus:border-sky-500"
            />

            {/* Priority Filter */}
            <select
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
              className="rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 px-4 py-2.5 text-xs text-slate-900 dark:text-slate-100 outline-none focus:border-sky-500 font-semibold"
            >
              <option value="All">All Priorities (0–100)</option>
              <option value="Critical">⚡ Critical (80–100)</option>
              <option value="High">▲ High (60–79)</option>
              <option value="Medium">● Medium (30–59)</option>
              <option value="Low">▽ Low (0–29)</option>
              <option value="Needs Review">⚠️ Needs Review</option>
            </select>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 px-4 py-2.5 text-xs text-slate-900 dark:text-slate-100 outline-none focus:border-sky-500"
            >
              <option value="All">All Statuses</option>
              <option value="Pending">Pending</option>
              <option value="Assigned">Assigned</option>
              <option value="In Progress">In Progress</option>
              <option value="Resolved">Resolved</option>
            </select>

            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 px-4 py-2.5 text-xs text-slate-900 dark:text-slate-100 outline-none focus:border-sky-500"
            >
              <option value="All">All Categories</option>
              <option value="Road Damage">Road Damage</option>
              <option value="Garbage">Garbage</option>
              <option value="Streetlight">Streetlight</option>
              <option value="Water Leakage">Water Leakage</option>
              <option value="Drainage">Drainage</option>
              <option value="Traffic Signal">Traffic Signal</option>
              <option value="Other">Other</option>
            </select>

            <select
              value={severityFilter}
              onChange={(e) => setSeverityFilter(e.target.value)}
              className="rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 px-4 py-2.5 text-xs text-slate-900 dark:text-slate-100 outline-none focus:border-sky-500"
            >
              <option value="All">All Severities</option>
              <option value="Low">Low Severity</option>
              <option value="Medium">Medium Severity</option>
              <option value="High">High Severity</option>
            </select>
          </div>
        </div>

        {/* Complaints Listing */}
        <div className="space-y-4">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>
              Showing <strong>{sortedComplaints.length}</strong> of {complaints.length} complaints (Sorted by AI Priority Score descending)
            </span>
          </div>

          {sortedComplaints.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-800 bg-white dark:bg-slate-900/50 p-12 text-center text-slate-500">
              No complaints match the filter criteria.
            </div>
          ) : (
            <div className="space-y-4">
              {sortedComplaints.map((c) => (
                <ComplaintCard key={c.id} complaint={c} isAdminView={true} />
              ))}
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
