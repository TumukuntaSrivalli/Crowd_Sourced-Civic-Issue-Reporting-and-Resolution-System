"use client";

import React from "react";
import { PriorityLevel } from "@/types/complaint";

interface PriorityBadgeProps {
  score?: number;
  level?: PriorityLevel | string;
  isProvisional?: boolean;
  needsReview?: boolean;
  size?: "sm" | "md" | "lg";
  showScore?: boolean;
}

export default function PriorityBadge({
  score,
  level,
  isProvisional = false,
  needsReview = false,
  size = "md",
  showScore = true,
}: PriorityBadgeProps) {
  // Infer level if only score is provided
  const resolvedLevel: PriorityLevel =
    (level as PriorityLevel) ||
    (typeof score === "number"
      ? score >= 80
        ? "Critical"
        : score >= 60
        ? "High"
        : score >= 30
        ? "Medium"
        : "Low"
      : "Low");

  const getStyle = () => {
    switch (resolvedLevel) {
      case "Critical":
        return {
          wrapper:
            "bg-rose-50 text-rose-800 border-rose-300 dark:bg-rose-950/80 dark:text-rose-200 dark:border-rose-800 shadow-xs",
          dot: "bg-rose-600 dark:bg-rose-400 animate-pulse",
          icon: "⚡",
          label: "CRITICAL",
        };
      case "High":
        return {
          wrapper:
            "bg-amber-50 text-amber-800 border-amber-300 dark:bg-amber-950/80 dark:text-amber-200 dark:border-amber-800",
          dot: "bg-amber-600 dark:bg-amber-400",
          icon: "▲",
          label: "HIGH",
        };
      case "Medium":
        return {
          wrapper:
            "bg-sky-50 text-sky-800 border-sky-300 dark:bg-sky-950/80 dark:text-sky-200 dark:border-sky-800",
          dot: "bg-sky-600 dark:bg-sky-400",
          icon: "●",
          label: "MEDIUM",
        };
      case "Low":
      default:
        return {
          wrapper:
            "bg-emerald-50 text-emerald-800 border-emerald-300 dark:bg-emerald-950/80 dark:text-emerald-200 dark:border-emerald-800",
          dot: "bg-emerald-600 dark:bg-emerald-400",
          icon: "▽",
          label: "LOW",
        };
    }
  };

  const style = getStyle();

  const sizeClass =
    size === "sm"
      ? "text-[11px] px-2 py-0.5 gap-1"
      : size === "lg"
      ? "text-sm px-3.5 py-1.5 gap-2"
      : "text-xs px-2.5 py-1 gap-1.5";

  return (
    <div
      className={`inline-flex items-center rounded-lg border font-bold tracking-wide transition-all ${style.wrapper} ${sizeClass}`}
      title={`Priority Level: ${resolvedLevel}${typeof score === "number" ? ` (${score}/100)` : ""}${
        needsReview ? " - Human Review Required" : isProvisional ? " - Provisional Estimate" : ""
      }`}
      role="status"
      aria-label={`Priority Level: ${resolvedLevel}, Score: ${score ?? "N/A"}/100`}
    >
      <span className={`h-2 w-2 rounded-full ${style.dot}`} aria-hidden="true" />
      <span aria-hidden="true">{style.icon}</span>
      <span>
        {style.label}
        {showScore && typeof score === "number" && (
          <span className="ml-1 opacity-90 font-mono font-extrabold">({score})</span>
        )}
      </span>

      {needsReview && (
        <span
          className="ml-1 rounded px-1 py-0.2 bg-amber-200 dark:bg-amber-800 text-[10px] text-amber-900 dark:text-amber-100 font-medium"
          title="Flagged for administrative human review"
        >
          Review
        </span>
      )}

      {!needsReview && isProvisional && (
        <span
          className="ml-1 rounded px-1 py-0.2 bg-slate-200 dark:bg-slate-700 text-[10px] text-slate-700 dark:text-slate-300 font-medium"
          title="Provisional assessment based on available data"
        >
          Prov.
        </span>
      )}
    </div>
  );
}

