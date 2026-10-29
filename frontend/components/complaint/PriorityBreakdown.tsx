"use client";

import React, { useState } from "react";
import { Complaint } from "@/types/complaint";
import PriorityBadge from "./PriorityBadge";

interface PriorityBreakdownProps {
  complaint: Complaint;
  compact?: boolean;
  isAdminView?: boolean;
}

export default function PriorityBreakdown({
  complaint,
  compact = false,
  isAdminView = false,
}: PriorityBreakdownProps) {
  const [expanded, setExpanded] = useState(!compact);

  const score = complaint.priorityScore ?? 50;
  const level = complaint.priorityLevel || (score >= 80 ? "Critical" : score >= 60 ? "High" : score >= 30 ? "Medium" : "Low");
  const factors = complaint.priorityFactors || {
    severity: complaint.severity === "High" ? 85 : complaint.severity === "Medium" ? 55 : 25,
    safetyRisk: 50,
    affectedPeople: 25,
    complaintAge: 10,
    isSafetyOverride: false,
    safetyRiskType: "Reported" as const,
  };

  const reasons =
    complaint.priorityReasons && complaint.priorityReasons.length > 0
      ? complaint.priorityReasons
      : complaint.priorityReason
      ? [complaint.priorityReason]
      : ["Priority evaluated according to standard civic impact formula."];

  const recommendedDept =
    complaint.recommendedDepartment || complaint.department || "Department Review Required";

  return (
    <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-900/90 shadow-xs overflow-hidden backdrop-blur-sm">
      {/* Top Banner / Score Summary */}
      <div className="p-4 sm:p-5 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3 flex-wrap">
          <PriorityBadge
            score={score}
            level={level}
            isProvisional={complaint.isProvisional}
            needsReview={complaint.priorityNeedsReview}
            size="lg"
          />

          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                Recommended Department:
              </span>
              <span className="inline-flex items-center rounded-md bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200 dark:border-indigo-800/80 px-2.5 py-0.5 text-xs font-bold text-indigo-700 dark:text-indigo-300">
                🏛️ {recommendedDept}
              </span>
            </div>
            {complaint.priorityCalculatedAt && (
              <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-0.5">
                Calculated: {new Date(complaint.priorityCalculatedAt).toLocaleString()}
                {complaint.priorityAlgorithmVersion && ` • v${complaint.priorityAlgorithmVersion}`}
              </p>
            )}
          </div>
        </div>

        {compact && (
          <button
            onClick={() => setExpanded(!expanded)}
            className="text-xs font-semibold text-sky-600 dark:text-sky-400 hover:underline flex items-center gap-1"
          >
            {expanded ? "Hide Breakdown ▲" : "View Breakdown ▼"}
          </button>
        )}
      </div>

      {/* Safety Override Notice if triggered */}
      {factors.isSafetyOverride && (
        <div className="px-5 py-2.5 bg-rose-50 dark:bg-rose-950/40 border-b border-rose-200 dark:border-rose-900/50 flex items-center gap-2 text-xs font-semibold text-rose-800 dark:text-rose-300">
          <span>🚨</span>
          <span>
            <strong>Safety Override Active:</strong> This complaint involves a confirmed immediate hazard and has been automatically escalated to Critical priority.
          </span>
        </div>
      )}

      {/* Review Required Notice if AI prediction was uncertain */}
      {complaint.priorityNeedsReview && !factors.isSafetyOverride && (
        <div className="px-5 py-2.5 bg-amber-50 dark:bg-amber-950/40 border-b border-amber-200 dark:border-amber-900/50 flex items-center gap-2 text-xs font-semibold text-amber-800 dark:text-amber-300">
          <span>⚠️</span>
          <span>
            <strong>Human Review Required:</strong> Scoring was generated with uncertain indicators or missing details. Authorized human verification recommended.
          </span>
        </div>
      )}

      {/* Expandable Breakdown Body */}
      {expanded && (
        <div className="p-5 space-y-5">
          {/* 4 Scoring Factor Bars */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Scoring Factors Breakdown (0–100 Weighted)
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* 1. Issue Severity (30%) */}
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-3 bg-slate-50/50 dark:bg-slate-950/30">
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <span className="font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                    <span>⚡</span> Issue Severity (30% weight)
                  </span>
                  <span className="font-mono font-bold text-slate-900 dark:text-slate-100">
                    {factors.severity}/100
                  </span>
                </div>
                <div className="h-2 w-full bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-rose-500 rounded-full transition-all duration-500"
                    style={{ width: `${Math.min(100, factors.severity)}%` }}
                  />
                </div>
              </div>

              {/* 2. Public Safety Risk (35%) */}
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-3 bg-slate-50/50 dark:bg-slate-950/30">
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <span className="font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                    <span>🛡️</span> Public Safety Risk (35% weight)
                    {factors.safetyRiskType && (
                      <span className="text-[10px] rounded px-1.5 py-0.2 bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400 font-medium">
                        {factors.safetyRiskType}
                      </span>
                    )}
                  </span>
                  <span className="font-mono font-bold text-slate-900 dark:text-slate-100">
                    {factors.safetyRisk}/100
                  </span>
                </div>
                <div className="h-2 w-full bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-amber-500 rounded-full transition-all duration-500"
                    style={{ width: `${Math.min(100, factors.safetyRisk)}%` }}
                  />
                </div>
              </div>

              {/* 3. Number of Affected People (20%) */}
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-3 bg-slate-50/50 dark:bg-slate-950/30">
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <span className="font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                    <span>👥</span> Affected Population (20% weight)
                  </span>
                  <span className="font-mono font-bold text-slate-900 dark:text-slate-100">
                    {factors.affectedPeople}/100
                  </span>
                </div>
                <div className="h-2 w-full bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-sky-500 rounded-full transition-all duration-500"
                    style={{ width: `${Math.min(100, factors.affectedPeople)}%` }}
                  />
                </div>
              </div>

              {/* 4. Complaint Age (15%) */}
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-3 bg-slate-50/50 dark:bg-slate-950/30">
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <span className="font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                    <span>⏳</span> Complaint Age (15% weight)
                  </span>
                  <span className="font-mono font-bold text-slate-900 dark:text-slate-100">
                    {factors.complaintAge}/100
                  </span>
                </div>
                <div className="h-2 w-full bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-emerald-500 rounded-full transition-all duration-500"
                    style={{ width: `${Math.min(100, factors.complaintAge)}%` }}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Explanation Bullets */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
              Why this complaint received a score of {score}/100:
            </h4>
            <ul className="space-y-1.5 text-xs text-slate-700 dark:text-slate-300">
              {reasons.map((r, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="text-sky-500 mt-0.5">•</span>
                  <span>{r}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}

