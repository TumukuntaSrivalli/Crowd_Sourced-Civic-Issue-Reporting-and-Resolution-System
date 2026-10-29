/**
 * AI-Powered Complaint Priority Scoring Engine (Backend Service)
 * CivicSense - Crowdsourced Civic Issue Reporting and Resolution System
 *
 * Implements deterministic 0-100 priority scoring based on:
 * - Issue Severity (30%)
 * - Public Safety Risk (35%)
 * - Number of Affected People (20%)
 * - Complaint Age (15%)
 */

const DEFAULT_PRIORITY_THRESHOLDS = {
  critical: 80,
  high: 60,
  medium: 30,
};

const DEFAULT_PRIORITY_WEIGHTS = {
  severity: 0.30,
  safetyRisk: 0.35,
  affectedPeople: 0.20,
  complaintAge: 0.15,
};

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

function recommendDepartment(category, title, description) {
  const combined = `${category || ""} ${title || ""} ${description || ""}`.toLowerCase();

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

  if (category === "Streetlight") return "Electrical Department";
  if (category === "Traffic Signal") return "Traffic Management";
  if (category === "Drainage") return "Drainage Department";
  if (category === "Water Leakage") return "Water Department";
  if (category === "Garbage") return "Sanitation Department";
  if (category === "Pothole" || category === "Road Damage") return "Roads Department";

  return "Department Review Required";
}

function getPriorityLevel(score, thresholds = DEFAULT_PRIORITY_THRESHOLDS) {
  if (score >= thresholds.critical) return "Critical";
  if (score >= thresholds.high) return "High";
  if (score >= thresholds.medium) return "Medium";
  return "Low";
}

function normalizeComplaintAge(createdAt, status) {
  if (status === "Resolved" || status === "Rejected") {
    return {
      score: 0,
      days: 0,
      text: "Resolution complete — age escalation paused",
    };
  }

  let createdMillis = null;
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
  const ageDays = ageMs / (1000 * 60 * 60 * 24);

  let score = 10;
  let text = "Recently submitted (under 24 hours)";

  if (ageDays >= 30) {
    score = 100;
    text = `Unresolved for over ${Math.floor(ageDays)} days — escalated`;
  } else if (ageDays >= 14) {
    score = Math.round(75 + ((ageDays - 14) / 16) * 20);
    text = `Pending for ${Math.floor(ageDays)} days — escalated`;
  } else if (ageDays >= 7) {
    score = Math.round(50 + ((ageDays - 7) / 7) * 24);
    text = `Pending for ${Math.floor(ageDays)} days — moderate wait time`;
  } else if (ageDays >= 3) {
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

function estimateAffectedPeople(description, reportedAffectedPeople, locationArea) {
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

  for (const kw of HIGH_IMPACT_KEYWORDS) {
    if (combined.includes(kw)) {
      return {
        score: 75,
        isDefault: 0,
        text: `High public footfall zone identified (${kw})`,
      };
    }
  }

  for (const kw of LOW_IMPACT_KEYWORDS) {
    if (combined.includes(kw)) {
      return {
        score: 15,
        isDefault: 0,
        text: "Localized/internal lane with limited direct public impact",
      };
    }
  }

  return {
    score: 25,
    isDefault: 1,
    text: "Standard neighborhood baseline (affected population not specified)",
  };
}

function evaluateSafetyRisk(category, severity, title, description, aiConfidence = 0.85, isConfirmedHazard = false) {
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

    return {
      score: 75,
      isImmediateHazard: false,
      isUncertainAI: true,
      riskType: "AI-Estimated",
      text: `Potential hazard noted (${matchingKeyword}) with low AI confidence (${(aiConfidence * 100).toFixed(0)}%) — requires human review`,
    };
  }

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

  return {
    score: 10,
    isImmediateHazard: false,
    isUncertainAI: false,
    riskType: "Reported",
    text: "No immediate public safety hazard identified",
  };
}

function calculatePriorityScore(input, options = {}) {
  const thresholds = options.thresholds || DEFAULT_PRIORITY_THRESHOLDS;
  const weights = options.weights || DEFAULT_PRIORITY_WEIGHTS;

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

  let weightedScore =
    severityScore * weights.severity +
    safetyEval.score * weights.safetyRisk +
    peopleEval.score * weights.affectedPeople +
    ageEval.score * weights.complaintAge;

  let isSafetyOverride = false;

  if (safetyEval.isImmediateHazard && !safetyEval.isUncertainAI) {
    isSafetyOverride = true;
    if (weightedScore < thresholds.critical) {
      weightedScore = Math.max(85, weightedScore);
    }
  }

  const finalScore = Math.min(100, Math.max(0, Math.round(weightedScore)));
  const priorityLevel = getPriorityLevel(finalScore, thresholds);

  const isProvisional = peopleEval.isDefault === 1 || !input.description || input.description.length < 20;
  const priorityNeedsReview = safetyEval.isUncertainAI || (isSafetyOverride && !input.isConfirmedHazard);

  const priorityReasons = [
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

module.exports = {
  calculatePriorityScore,
  recommendDepartment,
  getPriorityLevel,
  normalizeComplaintAge,
  estimateAffectedPeople,
  evaluateSafetyRisk,
  DEFAULT_PRIORITY_THRESHOLDS,
  DEFAULT_PRIORITY_WEIGHTS,
};

