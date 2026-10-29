/**
 * CivicSense - AI-Powered Complaint Priority Scoring System
 * Comprehensive Test Suite for 10 Master Prompt Requirements
 */

const test = require("node:test");
const assert = require("node:assert/strict");

const {
  calculatePriorityScore,
  recommendDepartment,
  getPriorityLevel,
  normalizeComplaintAge,
  estimateAffectedPeople,
  evaluateSafetyRisk,
  DEFAULT_PRIORITY_THRESHOLDS,
  DEFAULT_PRIORITY_WEIGHTS,
} = require("../backend/priorityScorer");

test("Case 1: Exposed electrical wire with high safety risk -> Critical priority", () => {
  const result = calculatePriorityScore({
    title: "Exposed live electrical wire hanging across sidewalk",
    description: "High voltage live wire sparking near residential gate. Dangerous shock hazard.",
    category: "Streetlight",
    severity: "High",
    status: "Pending",
    createdAt: new Date().toISOString(),
  });

  assert.equal(result.priorityLevel, "Critical");
  assert.ok(result.priorityScore >= 80, `Expected score >= 80, got ${result.priorityScore}`);
  assert.equal(result.recommendedDepartment, "Electrical Department");
  assert.equal(result.priorityFactors.isSafetyOverride, true);
  assert.ok(result.priorityReasons.some((r) => r.toLowerCase().includes("safety override") || r.toLowerCase().includes("safety hazard")));
});

test("Case 2: Major pothole with significant traffic danger -> High or Critical depending on inputs", () => {
  const result = calculatePriorityScore({
    title: "Deep pothole causing serious vehicle damage and traffic hazard on highway",
    description: "Deep open crater in middle lane of busy highway near school. Immediate accident danger.",
    category: "Road Damage",
    severity: "High",
    status: "Pending",
    createdAt: new Date(Date.now() - 3 * 86400000).toISOString(),
  });

  assert.ok(
    result.priorityLevel === "High" || result.priorityLevel === "Critical",
    `Expected High or Critical, got ${result.priorityLevel} (Score: ${result.priorityScore})`
  );
  assert.ok(result.priorityScore >= 60, `Expected score >= 60, got ${result.priorityScore}`);
  assert.equal(result.recommendedDepartment, "Roads Department");
  assert.ok(result.priorityFactors.safetyRisk >= 60);
});

test("Case 3: Minor pavement crack without identified danger -> Low or Medium priority", () => {
  const result = calculatePriorityScore({
    title: "Small hairline crack on inner sidewalk",
    description: "Minor cosmetic crack on quiet private alley footpath. No immediate safety hazard identified.",
    category: "Road Damage",
    severity: "Low",
    status: "Pending",
    createdAt: new Date().toISOString(),
  });

  assert.ok(
    result.priorityLevel === "Low" || result.priorityLevel === "Medium",
    `Expected Low or Medium, got ${result.priorityLevel} (Score: ${result.priorityScore})`
  );
  assert.ok(result.priorityScore < 60, `Expected score < 60, got ${result.priorityScore}`);
  assert.equal(result.recommendedDepartment, "Roads Department");
  assert.equal(result.priorityFactors.isSafetyOverride, false);
});

test("Case 4: Garbage accumulation affecting a large number of residents -> Priority reflects severity, impact, and age", () => {
  const result = calculatePriorityScore({
    title: "Overflowing garbage dump near central market and school",
    description: "Huge uncollected waste accumulation for days in busy market zone affecting hundreds of shoppers.",
    category: "Garbage",
    severity: "High",
    reportedAffectedPeople: 500,
    status: "Pending",
    createdAt: new Date(Date.now() - 10 * 86400000).toISOString(), // 10 days old
  });

  assert.ok(result.priorityScore >= 65, `Expected score >= 65, got ${result.priorityScore}`);
  assert.ok(result.priorityFactors.affectedPeople >= 75, `Expected affected people factor >= 75, got ${result.priorityFactors.affectedPeople}`);
  assert.ok(result.priorityFactors.complaintAge >= 50, `Expected age factor >= 50, got ${result.priorityFactors.complaintAge}`);
  assert.equal(result.recommendedDepartment, "Sanitation Department");
  assert.ok(
    result.priorityLevel === "High" || result.priorityLevel === "Critical",
    `Expected High or Critical, got ${result.priorityLevel}`
  );
});

test("Case 5: An unresolved complaint becomes older -> Age component increases", () => {
  const newComplaint = calculatePriorityScore({
    title: "Clogged drainage on street",
    description: "Drain water overflowing onto street during rains.",
    category: "Drainage",
    severity: "Medium",
    status: "Pending",
    createdAt: new Date().toISOString(), // 0 days
  });

  const oldComplaint = calculatePriorityScore({
    title: "Clogged drainage on street",
    description: "Drain water overflowing onto street during rains.",
    category: "Drainage",
    severity: "Medium",
    status: "Pending",
    createdAt: new Date(Date.now() - 20 * 86400000).toISOString(), // 20 days old
  });

  const resolvedComplaint = calculatePriorityScore({
    title: "Clogged drainage on street",
    description: "Drain water overflowing onto street during rains.",
    category: "Drainage",
    severity: "Medium",
    status: "Resolved",
    createdAt: new Date(Date.now() - 20 * 86400000).toISOString(),
  });

  assert.ok(
    oldComplaint.priorityFactors.complaintAge > newComplaint.priorityFactors.complaintAge,
    `Expected old age factor (${oldComplaint.priorityFactors.complaintAge}) > new age factor (${newComplaint.priorityFactors.complaintAge})`
  );
  assert.ok(
    oldComplaint.priorityScore > newComplaint.priorityScore,
    `Expected old score (${oldComplaint.priorityScore}) > new score (${newComplaint.priorityScore})`
  );
  // Resolved complaint pauses age escalation
  assert.equal(resolvedComplaint.priorityFactors.complaintAge, 0);
});

test("Case 6: A complaint with missing affected-person information -> Safe neutral default and provisional indication", () => {
  const result = calculatePriorityScore({
    title: "Water pipe leaking",
    description: "Clean water leaking slowly from municipal valve.",
    category: "Water Leakage",
    severity: "Low",
    status: "Pending",
    // No reportedAffectedPeople or high-impact keywords
  });

  assert.equal(result.priorityFactors.affectedPeople, 25, "Expected neutral default baseline of 25");
  assert.equal(result.isProvisional, true, "Expected isProvisional to be true when population details are absent");
  assert.ok(result.priorityReason.includes("neutral") || result.priorityReason.includes("baseline") || result.priorityReason.includes("Provisional"));
});

test("Case 7: An uncertain AI safety prediction -> Flag for review rather than falsely confirming an emergency", () => {
  const result = calculatePriorityScore({
    title: "Strange wire near pole",
    description: "Saw sparking wire near transformer maybe, not sure.",
    category: "Streetlight",
    severity: "Medium",
    status: "Pending",
    aiConfidence: 0.45, // Low confidence AI prediction (< 0.70)
  });

  assert.equal(result.priorityNeedsReview, true, "Expected priorityNeedsReview to be true for uncertain AI");
  assert.equal(result.priorityFactors.isSafetyOverride, false, "Safety override should not trigger automatically on uncertain AI");
  assert.equal(result.priorityFactors.safetyRiskType, "AI-Estimated");
  assert.ok(result.priorityReason.toLowerCase().includes("human review") || result.priorityReason.toLowerCase().includes("provisional"));
});

test("Case 8: An existing complaint without priority fields -> Functions properly with safe backwards compatibility", () => {
  const legacyComplaint = {
    id: "legacy-001",
    title: "Leaking fire hydrant",
    description: "Hydrant valve is dripping onto sidewalk.",
    category: "Water Leakage",
    severity: "Medium",
    status: "Pending",
  };

  const calculated = calculatePriorityScore({
    title: legacyComplaint.title,
    description: legacyComplaint.description,
    category: legacyComplaint.category,
    severity: legacyComplaint.severity,
    status: legacyComplaint.status,
  });

  assert.ok(typeof calculated.priorityScore === "number");
  assert.ok(calculated.priorityScore >= 0 && calculated.priorityScore <= 100);
  assert.ok(["Critical", "High", "Medium", "Low"].includes(calculated.priorityLevel));
  assert.equal(calculated.recommendedDepartment, "Water Department");
});

test("Case 9: A citizen attempts to submit a fake score -> Server recalculates and rejects tampering", () => {
  const maliciousSubmission = {
    title: "Small weed in pavement",
    description: "Tiny weed growing between pavement stones in quiet cul-de-sac.",
    category: "Other",
    severity: "Low",
    // Attacker tries to force high priority
    priorityScore: 99,
    priorityLevel: "Critical",
    priorityFactors: { severity: 100, safetyRisk: 100, affectedPeople: 100, complaintAge: 100 },
  };

  // Strip client-submitted score as server does
  const { priorityScore, priorityLevel, priorityFactors, ...cleanData } = maliciousSubmission;
  const serverEvaluated = calculatePriorityScore(cleanData);

  assert.ok(serverEvaluated.priorityScore < 40, `Server should calculate low score, got ${serverEvaluated.priorityScore}`);
  assert.notEqual(serverEvaluated.priorityScore, 99);
  assert.notEqual(serverEvaluated.priorityLevel, "Critical");
});

test("Case 10: A complaint changes category or assessment -> Score and department recommendation update correctly", () => {
  // Initial state: Minor road issue
  const initial = calculatePriorityScore({
    title: "Minor scratch on asphalt",
    description: "Cosmetic mark on road surface.",
    category: "Road Damage",
    severity: "Low",
    status: "Pending",
  });

  assert.equal(initial.recommendedDepartment, "Roads Department");
  assert.ok(initial.priorityScore < 50);

  // Updated assessment: Field investigation revealed exposed live high-voltage cables
  const updated = calculatePriorityScore({
    title: "Exposed live high voltage power cables",
    description: "Live wire with electrocution risk touching puddle.",
    category: "Streetlight",
    severity: "High",
    status: "Pending",
  });

  assert.equal(updated.recommendedDepartment, "Electrical Department");
  assert.equal(updated.priorityLevel, "Critical");
  assert.ok(updated.priorityScore >= 80);
  assert.ok(updated.priorityScore > initial.priorityScore);
});

