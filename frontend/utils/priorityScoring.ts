/**
 * AI-Powered Complaint Priority Scoring System
 * CivicSense - Crowdsourced Civic Issue Reporting and Resolution System
 *
 * Implements deterministic 0-100 priority scoring based on:
 * - Issue Severity (30%)
 * - Public Safety Risk (35%)
 * - Number of Affected People (20%)
 * - Complaint Age (15%)
 *
 * Formula:
 * Priority Score = (Severity * 0.30) + (Safety Risk * 0.35) + (Affected People * 0.20) + (Complaint Age * 0.15)
 */

export type PriorityLevel = "Critical" | "High" | "Medium" | "Low";

export interface PriorityFactors {
  severity: number;        // 0-100
  safetyRisk: number;      // 0-100
  affectedPeople: number;  // 0-100
  complaintAge: number;    // 0-100
  isSafetyOverride?: boolean;
  safetyRiskType?: "Confirmed" | "Reported" | "AI-Estimated";
}

export interface PriorityThresholds {
  critical: number; // default 80
  high: number;     // default 60
  medium: number;   // default 30
}

export interface PriorityWeights {
  severity: number;       // default 0.30
  safetyRisk: number;     // default 0.35
  affectedPeople: number; // default 0.20
  complaintAge: number;   // default 0.15
}

export const DEFAULT_PRIORITY_THRESHOLDS: PriorityThresholds = {
  critical: 80,
  high: 60,
  medium: 30,
};

export const DEFAULT_PRIORITY_WEIGHTS: PriorityWeights = {
  severity: 0.30,
  safetyRisk: 0.35,
  affectedPeople: 0.20,
  complaintAge: 0.15,
};

export interface ScoringInput {
  title?: string;
  description?: string;
  category?: string;
  severity?: "Low" | "Medium" | "High" | string;
  status?: string;
  createdAt?: any;
  aiCategory?: string;
  aiSeverity?: "Low" | "Medium" | "High" | string;
  aiConfidence?: number;
  reportedAffectedPeople?: number;
  locationArea?: string;
  isConfirmedHazard?: boolean;
}

export interface PriorityScoreResult {
  priorityScore: number;
  priorityLevel: PriorityLevel;
  priorityFactors: PriorityFactors;
  priorityReason: string;
  priorityReasons: string[];
  recommendedDepartment: string;
  priorityCalculatedAt: string;
  priorityNeedsReview: boolean;
  priorityAlgorithmVersion: string;
  isProvisional: boolean;
}

/**
 * High-hazard keywords that may indicate immediate danger to life or safety.
 */
const IMMEDIATE_HAZARD_KEYWORDS = [
  "live wire",
  "exposed wire",
  "sparking wire",
  "electric shock",
  "electrocution",
  "high voltage",
  "gas leak",
  "toxic fumes",
  "fire hazard",
  "bridge collapse",
  "structural collapse",
  "massive sinkhole",
  "deep open pit",
  "missing manhole cover",
  "open manhole",
  "major explosion",
  "chemical spill",
];

const MODERATE_HAZARD_KEYWORDS = [
  "deep pothole",
  "broken signal",
  "traffic signal failure",
  "traffic light not working",
  "water main burst",
  "flooding",
  "sewage overflow",
  "fallen tree",
  "road blockage",
  "unlit highway",
  "dark junction",
];

/**
 * High-density location keywords indicating large population impact.
 */
const HIGH_IMPACT_KEYWORDS = [
  "school",
  "hospital",
  "market",
  "metro station",
  "railway station",
  "bus terminal",
  "busy junction",
  "main road",
  "highway",
  "commercial hub",
  "hundreds",
  "entire colony",
  "entire neighborhood",
  "dense residential",
  "apartment complex",
];

const LOW_IMPACT_KEYWORDS = [
  "private alley",
  "dead end",
  "cul-de-sac",
  "backyard",
  "internal lane",
  "driveway",
  "isolated spot",
  "few residents",
  "minor crack",
  "cosmetic",
];

/**
 * Standard municipal department recommendation mapping.
 */
export function recommendDepartment(
  category?: string,
  title?: string,
  description?: string
): string {
  const combined = `${category || ""} ${title || ""} ${description || ""}`.toLowerCase();

  // 1. Electrical Department
  if (
    combined.includes("streetlight") ||
    combined.includes("street light") ||
    combined.includes("electrical") ||
    combined.includes("live wire") ||
    combined.includes("exposed wire") ||
    combined.includes("sparking") ||
    combined.includes("electric") ||
    combined.includes("transformer") ||
    combined.includes("power pole") ||
    combined.includes("power outage")
  ) {
    return "Electrical Department";
  }

  // 2. Traffic Management
  if (
    combined.includes("traffic signal") ||
    combined.includes("traffic light") ||
    combined.includes("traffic jam") ||
    combined.includes("signal failure") ||
    combined.includes("road signage") ||
    combined.includes("zebra crossing")
  ) {
    return "Traffic Management";
  }

  // 3. Drainage & Sewerage
  if (
    combined.includes("drainage") ||
    combined.includes("sewage") ||
    combined.includes("manhole") ||
    combined.includes("gutter") ||
    combined.includes("clogged drain") ||
    combined.includes("drain blockage")
  ) {
    return "Drainage Department";
  }

  // 4. Water Supply
  if (
    combined.includes("water leakage") ||
    combined.includes("water leak") ||
    combined.includes("water pipe") ||
    combined.includes("pipeline burst") ||
    combined.includes("water supply") ||
    combined.includes("contaminated water") ||
    combined.includes("drinking water")
  ) {
    return "Water Department";
  }

  // 5. Sanitation & Waste
  if (
    combined.includes("garbage") ||
    combined.includes("waste") ||
    combined.includes("trash") ||
    combined.includes("dump") ||
    combined.includes("litter") ||
    combined.includes("debris") ||
    combined.includes("stench") ||
    combined.includes("biohazard")
  ) {
    return "Sanitation Department";
  }

  // 6. Roads & Infrastructure
  if (
    combined.includes("pothole") ||
    combined.includes("road damage") ||
    combined.includes("road crack") ||
    combined.includes("pavement") ||
    combined.includes("sidewalk") ||
    combined.includes("footpath") ||
    combined.includes("asphalt") ||
    combined.includes("sinkhole") ||
    combined.includes("speed bump")
  ) {
    return "Roads Department";
  }

  // Match directly on known category keys
  if (category === "Streetlight") return "Electrical Department";
  if (category === "Traffic Signal") return "Traffic Management";
  if (category === "Drainage") return "Drainage Department";
  if (category === "Water Leakage") return "Water Department";
  if (category === "Garbage") return "Sanitation Department";
  if (category === "Pothole" || category === "Road Damage") return "Roads Department";

  // Safe fallback when no reliable match exists
  return "Department Review Required";
}

/**
 * Determine priority level label from numerical score and configurable thresholds.
 */
export function getPriorityLevel(
  score: number,
  thresholds: PriorityThresholds = DEFAULT_PRIORITY_THRESHOLDS
): PriorityLevel {
  if (score >= thresholds.critical) return "Critical";
  if (score >= thresholds.high) return "High";
  if (score >= thresholds.medium) return "Medium";
  return "Low";
}

/**
 * Calculate age component score (0-100) based on complaint creation time.
 * For resolved or rejected complaints, age escalation does not inflate priority.
 */
export function normalizeComplaintAge(
  createdAt?: any,
  status?: string
): { score: number; days: number; text: string } {
  // If complaint is resolved or rejected, age component does not increase urgency
  if (status === "Resolved" || status === "Rejected") {
    return {
      score: 0,
      days: 0,
      text: "Resolution complete — age escalation paused",
    };
  }

  let createdMillis: number | null = null;

  if (createdAt) {
    if (typeof createdAt === "number") {
      createdMillis = createdAt;
    } else if (typeof createdAt === "string") {
      const parsed = Date.parse(createdAt);
      if (!isNaN(parsed)) createdMillis = parsed;
    } else if (createdAt?.seconds) {
      createdMillis = createdAt.seconds * 1000;
    } else if (createdAt?.toDate && typeof createdAt.toDate === "function") {
      createdMillis = createdAt.toDate().getTime();
    }
  }

  if (!createdMillis) {
    return {
      score: 10,
      days: 0,
      text: "Recently reported (new submission)",
    };
  }

  const ageMs = Math.max(0, Date.now() - createdMillis);
  const ageHours = ageMs / (1000 * 60 * 60);
  const ageDays = ageHours / 24;

  let score = 10;
  let text = "Recently submitted (under 24 hours)";

  if (ageDays >= 30) {
    score = 100;
    text = `Unresolved for over ${Math.floor(ageDays)} days — escalated`;
  } else if (ageDays >= 14) {
    // 14 to 30 days: scales from 75 to 95
    score = Math.round(75 + ((ageDays - 14) / 16) * 20);
    text = `Pending for ${Math.floor(ageDays)} days — escalated`;
  } else if (ageDays >= 7) {
    // 7 to 14 days: scales from 50 to 74
    score = Math.round(50 + ((ageDays - 7) / 7) * 24);
    text = `Pending for ${Math.floor(ageDays)} days — moderate wait time`;
  } else if (ageDays >= 3) {
    // 3 to 7 days: scales from 25 to 49
    score = Math.round(25 + ((ageDays - 3) / 4) * 24);
    text = `Active for ${Math.floor(ageDays)} days`;
  } else if (ageDays >= 1) {
    score = 20;
    text = "Reported within the past 1-2 days";
  }

  return {
    score: Math.min(100, Math.max(0, score)),
    days: Number(ageDays.toFixed(1)),
    text,
  };
}

/**
 * Estimate affected population score (0-100).
 * Uses neutral default of 25 if unknown. Never invents counts.
 */
export function estimateAffectedPeople(
  description?: string,
  reportedAffectedPeople?: number,
  locationArea?: string
): { score: number; isDefault: number; text: string } {
  // If an explicit count or estimate is provided by reporting citizen or admin
  if (typeof reportedAffectedPeople === "number" && reportedAffectedPeople >= 0) {
    if (reportedAffectedPeople >= 500) {
      return { score: 95, isDefault: 0, text: "High public impact: 500+ residents in vicinity" };
    }
    if (reportedAffectedPeople >= 200) {
      return { score: 80, isDefault: 0, text: "Substantial impact: 200+ individuals affected" };
    }
    if (reportedAffectedPeople >= 50) {
      return { score: 60, isDefault: 0, text: "Moderate impact: 50+ residents affected" };
    }
    if (reportedAffectedPeople >= 10) {
      return { score: 35, isDefault: 0, text: "Local neighborhood impact: 10-50 people affected" };
    }
    return { score: 15, isDefault: 0, text: "Limited individual/household impact reported" };
  }

  const combined = `${description || ""} ${locationArea || ""}`.toLowerCase();

  // Check for high-traffic or public hubs
  for (const kw of HIGH_IMPACT_KEYWORDS) {
    if (combined.includes(kw)) {
      return {
        score: 75,
        isDefault: 0,
        text: `High public footfall zone identified (${kw})`,
      };
    }
  }

  // Check for localized/private spots
  for (const kw of LOW_IMPACT_KEYWORDS) {
    if (combined.includes(kw)) {
      return {
        score: 15,
        isDefault: 0,
        text: "Localized/internal lane with limited direct public impact",
      };
    }
  }

  // Clearly defined neutral default baseline
  return {
    score: 25,
    isDefault: 1,
    text: "Standard neighborhood baseline (affected population not specified)",
  };
}

/**
 * Evaluate Public Safety Risk (0-100).
 * Distinguishes between confirmed hazard, reported text risk, and AI-estimated risk.
 */
export function evaluateSafetyRisk(
  category?: string,
  severity?: string,
  title?: string,
  description?: string,
  aiConfidence: number = 0.85,
  isConfirmedHazard: boolean = false
): {
  score: number;
  isImmediateHazard: boolean;
  isUncertainAI: boolean;
  riskType: "Confirmed" | "Reported" | "AI-Estimated";
  text: string;
} {
  const combined = `${category || ""} ${title || ""} ${description || ""}`.toLowerCase();

  let hasImmediateHazardKeyword = false;
  let matchingKeyword = "";
  for (const kw of IMMEDIATE_HAZARD_KEYWORDS) {
    if (combined.includes(kw)) {
      hasImmediateHazardKeyword = true;
      matchingKeyword = kw;
      break;
    }
  }

  let hasModerateHazardKeyword = false;
  let moderateKeyword = "";
  for (const kw of MODERATE_HAZARD_KEYWORDS) {
    if (combined.includes(kw)) {
      hasModerateHazardKeyword = true;
      moderateKeyword = kw;
      break;
    }
  }

  const isLowAIConfidence = aiConfidence > 0 && aiConfidence < 0.70;

  // Case 1: Confirmed immediate hazard (either manually confirmed or high confidence)
  if (hasImmediateHazardKeyword) {
    if (isConfirmedHazard || aiConfidence >= 0.70) {
      return {
        score: 95,
        isImmediateHazard: true,
        isUncertainAI: false,
        riskType: isConfirmedHazard ? "Confirmed" : "AI-Estimated",
        text: `Severe safety hazard detected (${matchingKeyword}) — immediate risk of injury`,
      };
    }

    // Uncertain AI prediction: Do NOT falsely confirm emergency! Flag for human review.
    return {
      score: 75,
      isImmediateHazard: false,
      isUncertainAI: true,
      riskType: "AI-Estimated",
      text: `Potential hazard noted (${matchingKeyword}) with low AI confidence (${(aiConfidence * 100).toFixed(0)}%) — requires human review`,
    };
  }

  // Case 2: Moderate safety hazards (traffic signal, potholes on roadways, deep pits)
  if (hasModerateHazardKeyword) {
    const sev = severity || "Medium";
    const score = sev === "High" ? 75 : 60;
    return {
      score,
      isImmediateHazard: false,
      isUncertainAI: isLowAIConfidence,
      riskType: "Reported",
      text: `Identified safety concern (${moderateKeyword}) affecting transit or pedestrians`,
    };
  }

  // Case 3: Based on general severity and category
  if (category === "Streetlight" && severity === "High") {
    return {
      score: 55,
      isImmediateHazard: false,
      isUncertainAI: false,
      riskType: "Reported",
      text: "Unlit public area posing moderate nighttime pedestrian risk",
    };
  }

  if (category === "Garbage" && severity === "High") {
    return {
      score: 50,
      isImmediateHazard: false,
      isUncertainAI: false,
      riskType: "Reported",
      text: "Public sanitation concern posing potential environmental and health risks",
    };
  }

  if (severity === "High") {
    return {
      score: 55,
      isImmediateHazard: false,
      isUncertainAI: false,
      riskType: "Reported",
      text: "Elevated civic disruption with potential safety implications",
    };
  }

  if (severity === "Medium") {
    return {
      score: 30,
      isImmediateHazard: false,
      isUncertainAI: false,
      riskType: "Reported",
      text: "Moderate inconvenience; no acute safety hazard identified",
    };
  }

  // Low severity default
  return {
    score: 10,
    isImmediateHazard: false,
    isUncertainAI: false,
    riskType: "Reported",
    text: "No immediate public safety hazard identified",
  };
}

/**
 * Main Priority Score Calculation Algorithm
 *
 * Implements:
 * (Severity * 0.30) + (Safety Risk * 0.35) + (Affected People * 0.20) + (Complaint Age * 0.15)
 *
 * Returns rounded integer between 0 and 100 with comprehensive factor breakdown,
 * reason explanation bullets, and provisional / review flags.
 */
export function calculatePriorityScore(
  input: ScoringInput,
  options?: {
    thresholds?: PriorityThresholds;
    weights?: PriorityWeights;
  }
): PriorityScoreResult {
  const thresholds = options?.thresholds || DEFAULT_PRIORITY_THRESHOLDS;
  const weights = options?.weights || DEFAULT_PRIORITY_WEIGHTS;

  const rawSeverity = (input.aiSeverity || input.severity || "Low").toString();
  const severityScore =
    rawSeverity.toLowerCase() === "high"
      ? 85
      : rawSeverity.toLowerCase() === "medium"
      ? 55
      : 25;

  const severityText =
    severityScore >= 80
      ? "High severity issue requiring prioritized handling"
      : severityScore >= 50
      ? "Medium severity issue with manageable civic impact"
      : "Minor severity issue suitable for routine servicing";

  const aiConf = typeof input.aiConfidence === "number" ? input.aiConfidence : 0.85;
  const safetyEval = evaluateSafetyRisk(
    input.category || input.aiCategory,
    input.severity || input.aiSeverity,
    input.title,
    input.description,
    aiConf,
    Boolean(input.isConfirmedHazard)
  );

  const peopleEval = estimateAffectedPeople(
    input.description,
    input.reportedAffectedPeople,
    input.locationArea
  );

  const ageEval = normalizeComplaintAge(input.createdAt, input.status);

  // Compute weighted priority score
  let weightedScore =
    severityScore * weights.severity +
    safetyEval.score * weights.safetyRisk +
    peopleEval.score * weights.affectedPeople +
    ageEval.score * weights.complaintAge;

  let isSafetyOverride = false;

  // Apply safety override for confirmed immediate hazards
  if (safetyEval.isImmediateHazard && !safetyEval.isUncertainAI) {
    isSafetyOverride = true;
    if (weightedScore < thresholds.critical) {
      weightedScore = Math.max(85, weightedScore);
    }
  }

  const finalScore = Math.min(100, Math.max(0, Math.round(weightedScore)));
  const priorityLevel = getPriorityLevel(finalScore, thresholds);

  // Determine if score is provisional or needs review
  const isProvisional = peopleEval.isDefault === 1 || !input.description || input.description.length < 20;
  const priorityNeedsReview = safetyEval.isUncertainAI || (isSafetyOverride && !input.isConfirmedHazard);

  // Compile concise bullet explanations
  const priorityReasons: string[] = [
    severityText,
    `${safetyEval.text} [${safetyEval.riskType}]`,
    peopleEval.text,
    ageEval.text,
  ];

  if (isSafetyOverride) {
    priorityReasons.unshift("Safety override engaged: Elevated to Critical due to confirmed immediate hazard");
  } else if (priorityNeedsReview) {
    priorityReasons.unshift("Provisional scoring: Flagged for administrative human review due to uncertain indicators");
  }

  const priorityReason = priorityReasons.join(" • ");

  const recommendedDept = recommendDepartment(
    input.category || input.aiCategory,
    input.title,
    input.description
  );

  return {
    priorityScore: finalScore,
    priorityLevel,
    priorityFactors: {
      severity: severityScore,
      safetyRisk: safetyEval.score,
      affectedPeople: peopleEval.score,
      complaintAge: ageEval.score,
      isSafetyOverride,
      safetyRiskType: safetyEval.riskType,
    },
    priorityReason,
    priorityReasons,
    recommendedDepartment: recommendedDept,
    priorityCalculatedAt: new Date().toISOString(),
    priorityNeedsReview,
    priorityAlgorithmVersion: "1.0.0",
    isProvisional,
  };
}

/**
 * Safely backward-compatibly resolve priority properties for any complaint,
 * ensuring existing database records without priority fields work seamlessly.
 */
export function ensurePriorityFields(complaint: any): PriorityScoreResult {
  if (
    typeof complaint?.priorityScore === "number" &&
    complaint?.priorityLevel &&
    complaint?.priorityFactors
  ) {
    return {
      priorityScore: complaint.priorityScore,
      priorityLevel: complaint.priorityLevel,
      priorityFactors: complaint.priorityFactors,
      priorityReason: complaint.priorityReason || "Priority assessed by municipal system",
      priorityReasons: Array.isArray(complaint.priorityReasons)
        ? complaint.priorityReasons
        : [complaint.priorityReason || "Standard priority assessment"],
      recommendedDepartment:
        complaint.recommendedDepartment ||
        recommendDepartment(complaint.category, complaint.title, complaint.description),
      priorityCalculatedAt: complaint.priorityCalculatedAt || new Date().toISOString(),
      priorityNeedsReview: Boolean(complaint.priorityNeedsReview),
      priorityAlgorithmVersion: complaint.priorityAlgorithmVersion || "1.0.0",
      isProvisional: Boolean(complaint.isProvisional),
    };
  }

  // Calculate deterministically for legacy complaint
  return calculatePriorityScore({
    title: complaint?.title,
    description: complaint?.description,
    category: complaint?.category,
    severity: complaint?.severity,
    status: complaint?.status,
    createdAt: complaint?.createdAt,
    aiCategory: complaint?.aiCategory,
    aiSeverity: complaint?.aiSeverity,
    aiConfidence: complaint?.aiConfidence,
  });
}

