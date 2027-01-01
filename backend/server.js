/**
 * Civic Issue Reporting and Resolution System - Backend API Service
 * Powered by Firebase Admin SDK, Cloud Firestore, and Express.js
 */

const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const compression = require("compression");
const morgan = require("morgan");
const { admin, db, auth } = require("./firebaseAdmin");
const {
  calculatePriorityScore,
  recommendDepartment,
  getPriorityLevel,
  DEFAULT_PRIORITY_THRESHOLDS,
  DEFAULT_PRIORITY_WEIGHTS,
} = require("./priorityScorer");
require("dotenv").config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(helmet({ contentSecurityPolicy: false }));
app.use(compression());
app.use(
  cors({
    origin: "*",
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));
app.use(morgan("dev"));

// Fallback seed complaints in case Firestore is unreachable during local testing
const fallbackComplaints = [
  {
    id: "civic-001",
    title: "Deep Pothole on Main Road near St. Marks School",
    description: "Hazardous pothole causing traffic congestion and vehicle damage near school zone.",
    category: "Road Damage",
    severity: "High",
    status: "In Progress",
    assignedTo: "Officer Rajesh Kumar",
    department: "Roads Department",
    recommendedDepartment: "Roads Department",
    location: { latitude: 17.385044, longitude: 78.486671 },
    isDuplicate: false,
    priorityScore: 88,
    priorityLevel: "Critical",
    priorityFactors: {
      severity: 85,
      safetyRisk: 75,
      affectedPeople: 75,
      complaintAge: 40,
      isSafetyOverride: false,
      safetyRiskType: "Reported",
    },
    priorityReason: "High severity issue • Identified safety concern (deep pothole) • High public footfall zone identified (school) • Active for 4 days",
    priorityReasons: [
      "High severity issue requiring prioritized handling",
      "Identified safety concern (deep pothole) affecting transit [Reported]",
      "High public footfall zone identified (school)",
      "Active for 4 days",
    ],
    priorityCalculatedAt: new Date().toISOString(),
    priorityNeedsReview: false,
    priorityAlgorithmVersion: "1.0.0",
    isProvisional: false,
    createdAt: new Date(Date.now() - 4 * 86400000).toISOString(),
  },
  {
    id: "civic-002",
    title: "Overflowing Garbage Dump near Sector 4 Market",
    description: "Waste collection delayed for days, causing health hazards and stench in busy market.",
    category: "Garbage",
    severity: "High",
    status: "Pending",
    assignedTo: null,
    department: "Sanitation Department",
    recommendedDepartment: "Sanitation Department",
    location: { latitude: 17.4399, longitude: 78.4983 },
    isDuplicate: false,
    priorityScore: 78,
    priorityLevel: "High",
    priorityFactors: {
      severity: 85,
      safetyRisk: 50,
      affectedPeople: 75,
      complaintAge: 65,
      isSafetyOverride: false,
      safetyRiskType: "Reported",
    },
    priorityReason: "High severity issue • Public sanitation concern • High public footfall zone identified (market) • Pending for 8 days",
    priorityReasons: [
      "High severity issue requiring prioritized handling",
      "Public sanitation concern posing potential environmental and health risks [Reported]",
      "High public footfall zone identified (market)",
      "Pending for 8 days — moderate wait time",
    ],
    priorityCalculatedAt: new Date().toISOString(),
    priorityNeedsReview: false,
    priorityAlgorithmVersion: "1.0.0",
    isProvisional: false,
    createdAt: new Date(Date.now() - 8 * 86400000).toISOString(),
  },
  {
    id: "civic-003",
    title: "Broken Streetlight on Park Avenue Lane 3",
    description: "Dark street corner posing safety risks for evening pedestrians.",
    category: "Streetlight",
    severity: "Medium",
    status: "Resolved",
    assignedTo: "Officer Ananya Verma",
    department: "Electrical Department",
    recommendedDepartment: "Electrical Department",
    location: { latitude: 17.4239, longitude: 78.4738 },
    isDuplicate: false,
    priorityScore: 32,
    priorityLevel: "Medium",
    priorityFactors: {
      severity: 55,
      safetyRisk: 30,
      affectedPeople: 25,
      complaintAge: 0,
      isSafetyOverride: false,
      safetyRiskType: "Reported",
    },
    priorityReason: "Medium severity issue • Moderate inconvenience • Standard neighborhood baseline • Resolution complete",
    priorityReasons: [
      "Medium severity issue with manageable civic impact",
      "Moderate inconvenience; no acute safety hazard identified [Reported]",
      "Standard neighborhood baseline (affected population not specified)",
      "Resolution complete — age escalation paused",
    ],
    priorityCalculatedAt: new Date().toISOString(),
    priorityNeedsReview: false,
    priorityAlgorithmVersion: "1.0.0",
    isProvisional: true,
    createdAt: new Date(Date.now() - 12 * 86400000).toISOString(),
  },
];

// ---------------------------------------------------------------------------
// AUTH & ROLE-BASED ACCESS CONTROL MIDDLEWARE
// ---------------------------------------------------------------------------

/**
 * Verify Firebase ID Token passed via Authorization: Bearer <token>
 * Attaches verified req.user = { uid, email, role }
 */
async function requireAuth(req, res, next) {
  const authHeader = req.headers.authorization || "";
  if (!authHeader.startsWith("Bearer ")) {
    return res.status(401).json({
      error: "Authentication required",
      message: "Missing or invalid Authorization Bearer token.",
    });
  }

  const token = authHeader.slice("Bearer ".length).trim();
  if (!token) {
    return res.status(401).json({ error: "Authentication token is empty." });
  }

  if (!auth) {
    return res.status(503).json({
      error: "Authentication service unavailable",
      message: "Firebase Admin Auth is not configured on this server.",
    });
  }

  try {
    const decoded = await auth.verifyIdToken(token);
    let role = "citizen";

    if (db) {
      const userDoc = await db.collection("users").doc(decoded.uid).get();
      if (userDoc.exists) {
        const storedRole = userDoc.data()?.role;
        if (storedRole === "admin" || storedRole === "officer" || storedRole === "citizen") {
          role = storedRole;
        }
      }
    }

    req.user = {
      uid: decoded.uid,
      email: decoded.email || "",
      role,
    };
    return next();
  } catch (err) {
    console.warn("Token verification failed:", err.message);
    return res.status(401).json({
      error: "Invalid or expired token",
      message: "Please sign in again to obtain a valid session token.",
    });
  }
}

/**
 * Restrict endpoint access to specific verified roles.
 */
function requireRole(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: "Authentication required." });
    }
    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        error: "Forbidden",
        message: "You do not have permission to access this resource.",
      });
    }
    return next();
  };
}

// ---------------------------------------------------------------------------
// ROUTES
// ---------------------------------------------------------------------------

// 1. Health & Root Endpoint
app.get("/", (req, res) => {
  res.status(200).json({
    service: "Crowdsourced Civic Issue Reporting and Resolution System - Backend",
    version: "1.1.0",
    engine: "Firebase Cloud Firestore & Admin SDK with AI Priority Scoring",
    status: "Healthy",
    timestamp: new Date().toISOString(),
  });
});

app.get("/health", (req, res) => {
  res.status(200).json({
    status: "UP",
    uptimeSeconds: Math.floor(process.uptime()),
    firebaseConnected: Boolean(db),
    timestamp: new Date().toISOString(),
  });
});

// Priority Configuration Endpoint
app.get("/api/v1/complaints/priority-config", (req, res) => {
  res.status(200).json({
    version: "1.0.0",
    weights: DEFAULT_PRIORITY_WEIGHTS,
    thresholds: DEFAULT_PRIORITY_THRESHOLDS,
    formula: "Priority Score = (Severity * 0.30) + (Safety Risk * 0.35) + (Affected People * 0.20) + (Complaint Age * 0.15)",
  });
});

// Helper: Strip all personal details (PII) for public tracking & map views
function toPublicComplaint(id, data) {
  const lat = Number(data?.location?.latitude);
  const lng = Number(data?.location?.longitude);
  const hasLocation = Number.isFinite(lat) && Number.isFinite(lng);

  let priorityScore = typeof data?.priorityScore === "number" ? data.priorityScore : undefined;
  let priorityLevel = data?.priorityLevel;
  let recommendedDepartment = data?.recommendedDepartment || data?.department;

  if (typeof priorityScore !== "number") {
    const computed = calculatePriorityScore({
      title: data?.title,
      description: data?.description,
      category: data?.category,
      severity: data?.severity,
      status: data?.status,
      createdAt: data?.createdAt,
      aiCategory: data?.aiCategory,
      aiSeverity: data?.aiSeverity,
      aiConfidence: data?.aiConfidence,
    });
    priorityScore = computed.priorityScore;
    priorityLevel = computed.priorityLevel;
    recommendedDepartment = recommendedDepartment || computed.recommendedDepartment;
  }

  return {
    id,
    title: data?.title || "Civic Issue",
    category: data?.category || data?.aiCategory || "Other",
    severity: data?.severity || data?.aiSeverity || "Low",
    status: data?.status || "Pending",
    priorityScore,
    priorityLevel: priorityLevel || getPriorityLevel(priorityScore),
    recommendedDepartment: recommendedDepartment || "Department Review Required",
    // Round coordinates to 3 decimals (~110m) so exact private addresses aren't exposed
    location: hasLocation
      ? {
          latitude: Number(lat.toFixed(3)),
          longitude: Number(lng.toFixed(3)),
        }
      : null,
    createdAt: data?.createdAt?.toDate
      ? data.createdAt.toDate().toISOString()
      : data?.createdAt?.seconds
      ? new Date(data.createdAt.seconds * 1000).toISOString()
      : data?.createdAt || null,
    updatedAt: data?.updatedAt?.toDate
      ? data.updatedAt.toDate().toISOString()
      : data?.updatedAt?.seconds
      ? new Date(data.updatedAt.seconds * 1000).toISOString()
      : data?.updatedAt || null,
  };
}

// 1b. PUBLIC Read-Only Complaints (no personal details, safe for homepage map)
app.get("/api/v1/public/complaints", async (req, res) => {
  try {
    if (db) {
      const snapshot = await db.collection("complaints").orderBy("createdAt", "desc").limit(100).get();
      const complaints = snapshot.docs.map((doc) => toPublicComplaint(doc.id, doc.data()));
      return res.status(200).json({ complaints, count: complaints.length });
    }
  } catch (err) {
    console.warn("Public complaints fetch fallback:", err.message);
  }

  const publicFallback = fallbackComplaints.map((c) => toPublicComplaint(c.id, c));
  return res.status(200).json({ complaints: publicFallback, count: publicFallback.length });
});

// 1c. PUBLIC Track Single Complaint by ID (no personal details)
app.get("/api/v1/public/complaints/:id", async (req, res) => {
  const { id } = req.params;
  if (!id || id.length > 128) {
    return res.status(400).json({ error: "Invalid complaint ID." });
  }

  try {
    if (db) {
      const docSnap = await db.collection("complaints").doc(id).get();
      if (!docSnap.exists) {
        return res.status(404).json({ error: "Complaint not found." });
      }
      return res.status(200).json({ complaint: toPublicComplaint(docSnap.id, docSnap.data()) });
    }
  } catch (err) {
    console.warn("Public complaint lookup fallback:", err.message);
  }

  const match = fallbackComplaints.find((c) => c.id === id);
  if (!match) {
    return res.status(404).json({ error: "Complaint not found." });
  }
  return res.status(200).json({ complaint: toPublicComplaint(match.id, match) });
});

// 2. GET All Complaints (Staff only: Admin & Officer)
app.get("/api/v1/complaints", requireAuth, requireRole("admin", "officer"), async (req, res) => {
  try {
    if (db) {
      const snapshot = await db.collection("complaints").orderBy("createdAt", "desc").get();
      const complaints = snapshot.docs.map((doc) => {
        const data = doc.data();
        // Fallback for complaints without priority fields
        if (typeof data.priorityScore !== "number") {
          const priorityResult = calculatePriorityScore({
            title: data.title,
            description: data.description,
            category: data.category,
            severity: data.severity,
            status: data.status,
            createdAt: data.createdAt,
            aiCategory: data.aiCategory,
            aiSeverity: data.aiSeverity,
            aiConfidence: data.aiConfidence,
          });
          return {
            id: doc.id,
            ...data,
            ...priorityResult,
          };
        }
        return {
          id: doc.id,
          ...data,
        };
      });
      return res.status(200).json({ complaints, count: complaints.length });
    }
  } catch (err) {
    console.warn("Firestore fetch fallback:", err.message);
  }

  res.status(200).json({ complaints: fallbackComplaints, count: fallbackComplaints.length });
});

// 3. POST New Complaint with Verified Server-Side Priority Score (Authenticated users only)
app.post("/api/v1/complaints", requireAuth, async (req, res) => {
  try {
    const data = req.body;
    if (!data.title) {
      return res.status(400).json({ error: "Complaint title is required." });
    }

    // Strip client-submitted priority values to prevent client manipulation
    const {
      priorityScore: _ignoredScore,
      priorityLevel: _ignoredLevel,
      priorityFactors: _ignoredFactors,
      ...cleanData
    } = data;

    // Calculate server-side deterministic priority score
    const priorityResult = calculatePriorityScore({
      title: cleanData.title,
      description: cleanData.description,
      category: cleanData.category,
      severity: cleanData.severity,
      aiCategory: cleanData.aiCategory,
      aiSeverity: cleanData.aiSeverity,
      aiConfidence: cleanData.aiConfidence,
      reportedAffectedPeople: cleanData.reportedAffectedPeople,
      locationArea: cleanData.location?.area,
      status: cleanData.status || "Pending",
      createdAt: new Date().toISOString(),
    });

    const recommendedDept = recommendDepartment(
      cleanData.category,
      cleanData.title,
      cleanData.description
    );

    const newRecord = {
      ...cleanData,
      userId: req.user.uid,
      status: "Pending",
      department: cleanData.department || recommendedDept,
      recommendedDepartment: recommendedDept,
      priorityScore: priorityResult.priorityScore,
      priorityLevel: priorityResult.priorityLevel,
      priorityFactors: priorityResult.priorityFactors,
      priorityReason: priorityResult.priorityReason,
      priorityReasons: priorityResult.priorityReasons,
      priorityCalculatedAt: priorityResult.priorityCalculatedAt,
      priorityNeedsReview: priorityResult.priorityNeedsReview,
      priorityAlgorithmVersion: priorityResult.priorityAlgorithmVersion,
      isProvisional: priorityResult.isProvisional,
      createdAt: admin.firestore ? admin.firestore.FieldValue.serverTimestamp() : new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    if (db) {
      const docRef = await db.collection("complaints").add(newRecord);
      return res.status(201).json({
        id: docRef.id,
        message: "Complaint created in Firestore with AI Priority Score.",
        priorityScore: priorityResult.priorityScore,
        priorityLevel: priorityResult.priorityLevel,
        recommendedDepartment: recommendedDept,
      });
    }

    return res.status(201).json({
      id: `civic-${Date.now()}`,
      message: "Complaint recorded with AI Priority Score.",
      priorityScore: priorityResult.priorityScore,
      priorityLevel: priorityResult.priorityLevel,
      recommendedDepartment: recommendedDept,
    });
  } catch (err) {
    console.error("Create complaint error:", err);
    res.status(500).json({ error: "Failed to create complaint", message: err.message });
  }
});

// 4. PATCH Complaint Status (Staff only: Admin & Officer)
app.patch("/api/v1/complaints/:id/status", requireAuth, requireRole("admin", "officer"), async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!status) {
      return res.status(400).json({ error: "Status field is required." });
    }

    if (db) {
      const docRef = db.collection("complaints").doc(id);
      const docSnap = await docRef.get();
      let priorityUpdate = {};

      if (docSnap.exists) {
        const currentData = docSnap.data();
        const priorityResult = calculatePriorityScore({
          title: currentData.title,
          description: currentData.description,
          category: currentData.category,
          severity: currentData.severity,
          status,
          createdAt: currentData.createdAt,
          aiCategory: currentData.aiCategory,
          aiSeverity: currentData.aiSeverity,
          aiConfidence: currentData.aiConfidence,
        });

        priorityUpdate = {
          priorityScore: priorityResult.priorityScore,
          priorityLevel: priorityResult.priorityLevel,
          priorityFactors: priorityResult.priorityFactors,
          priorityReason: priorityResult.priorityReason,
          priorityReasons: priorityResult.priorityReasons,
          priorityCalculatedAt: priorityResult.priorityCalculatedAt,
        };
      }

      await docRef.update({
        status,
        ...priorityUpdate,
        updatedAt: new Date().toISOString(),
      });

      return res.status(200).json({ success: true, id, status, ...priorityUpdate });
    }

    res.status(200).json({ success: true, id, status });
  } catch (err) {
    console.error("Status update error:", err);
    res.status(500).json({ error: "Failed to update complaint status", message: err.message });
  }
});

// 5. PATCH Assign Officer (Admin only)
app.patch("/api/v1/complaints/:id/assign", requireAuth, requireRole("admin"), async (req, res) => {
  try {
    const { id } = req.params;
    const { officerId, officerName } = req.body;

    if (!officerId && !officerName) {
      return res.status(400).json({ error: "Officer information is required." });
    }

    if (db) {
      await db.collection("complaints").doc(id).update({
        assignedTo: officerName || officerId,
        status: "Assigned",
        updatedAt: new Date().toISOString(),
      });
      return res.status(200).json({ success: true, id, assignedTo: officerName || officerId });
    }

    res.status(200).json({ success: true, id, assignedTo: officerName || officerId });
  } catch (err) {
    console.error("Assignment error:", err);
    res.status(500).json({ error: "Failed to assign officer", message: err.message });
  }
});

// 6. POST Batch Recalculate Priorities (Admin only)
app.post("/api/v1/complaints/recalculate-priorities", requireAuth, requireRole("admin"), async (req, res) => {
  try {
    let updatedCount = 0;
    if (db) {
      const snapshot = await db.collection("complaints").get();
      const batch = db.batch();

      for (const doc of snapshot.docs) {
        const data = doc.data();
        if (data.status !== "Resolved" && data.status !== "Rejected") {
          const priorityResult = calculatePriorityScore({
            title: data.title,
            description: data.description,
            category: data.category,
            severity: data.severity,
            status: data.status,
            createdAt: data.createdAt,
            aiCategory: data.aiCategory,
            aiSeverity: data.aiSeverity,
            aiConfidence: data.aiConfidence,
          });

          const recDept = recommendDepartment(data.category, data.title, data.description);

          batch.update(doc.ref, {
            priorityScore: priorityResult.priorityScore,
            priorityLevel: priorityResult.priorityLevel,
            priorityFactors: priorityResult.priorityFactors,
            priorityReason: priorityResult.priorityReason,
            priorityReasons: priorityResult.priorityReasons,
            recommendedDepartment: recDept,
            priorityCalculatedAt: priorityResult.priorityCalculatedAt,
            priorityNeedsReview: priorityResult.priorityNeedsReview,
            isProvisional: priorityResult.isProvisional,
            updatedAt: new Date().toISOString(),
          });
          updatedCount++;
        }
      }

      if (updatedCount > 0) {
        await batch.commit();
      }
    }

    res.status(200).json({
      success: true,
      updated: updatedCount,
      message: `Refreshed priority scores for ${updatedCount} open complaints.`,
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    console.error("Recalculate error:", err);
    res.status(500).json({ error: "Failed to recalculate priorities", message: err.message });
  }
});

// 7. GET Aggregated Civic Analytics (Admin only)
app.get("/api/v1/analytics/stats", requireAuth, requireRole("admin"), async (req, res) => {
  try {
    let list = fallbackComplaints;

    if (db) {
      const snapshot = await db.collection("complaints").get();
      if (!snapshot.empty) {
        list = snapshot.docs.map((doc) => doc.data());
      }
    }

    const total = list.length;
    let pending = 0;
    let assigned = 0;
    let inProgress = 0;
    let resolved = 0;
    const categoryCount = {};
    const severityCount = { Low: 0, Medium: 0, High: 0 };
    const priorityCount = { Critical: 0, High: 0, Medium: 0, Low: 0 };

    list.forEach((c) => {
      if (c.status === "Pending") pending++;
      if (c.status === "Assigned") assigned++;
      if (c.status === "In Progress") inProgress++;
      if (c.status === "Resolved") resolved++;

      const cat = c.category || c.aiCategory || "Other";
      categoryCount[cat] = (categoryCount[cat] || 0) + 1;

      const sev = c.severity || c.aiSeverity || "Low";
      if (severityCount[sev] !== undefined) severityCount[sev]++;

      const pLevel = c.priorityLevel || (c.priorityScore ? getPriorityLevel(c.priorityScore) : "Low");
      if (priorityCount[pLevel] !== undefined) priorityCount[pLevel]++;
    });

    res.status(200).json({
      total,
      pending,
      assigned,
      inProgress,
      resolved,
      resolutionRate: total > 0 ? Number(((resolved / total) * 100).toFixed(1)) : 0,
      categoryCount,
      severityCount,
      priorityCount,
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    console.error("Analytics error:", err);
    res.status(500).json({ error: "Failed to aggregate analytics", message: err.message });
  }
});

// 7b. Admin-only: Update a user's role (e.g. approve/promote a citizen to officer)
app.patch("/api/v1/admin/users/:uid/role", requireAuth, requireRole("admin"), async (req, res) => {
  try {
    const { uid } = req.params;
    const { role } = req.body;
    const allowedRoles = ["citizen", "officer", "admin"];

    if (!allowedRoles.includes(role)) {
      return res.status(400).json({ error: "Invalid role. Must be citizen, officer, or admin." });
    }

    if (!db) {
      return res.status(503).json({ error: "Firestore is not connected." });
    }

    await db.collection("users").doc(uid).update({
      role,
      updatedAt: new Date().toISOString(),
    });

    if (auth) {
      await auth.setCustomUserClaims(uid, { role }).catch(() => {});
    }

    return res.status(200).json({ success: true, uid, role });
  } catch (err) {
    console.error("Role update error:", err);
    return res.status(500).json({ error: "Failed to update user role", message: err.message });
  }
});

// 7c. Admin-only: Provision a new municipal officer account
app.post("/api/v1/admin/officers", requireAuth, requireRole("admin"), async (req, res) => {
  try {
    const { fullName, email, password, department } = req.body;
    if (!fullName || !email || !password) {
      return res.status(400).json({ error: "fullName, email, and password are required." });
    }
    if (String(password).length < 8) {
      return res.status(400).json({ error: "Officer password must be at least 8 characters." });
    }
    if (!auth || !db) {
      return res.status(503).json({ error: "Firebase Admin services are not connected." });
    }

    const userRecord = await auth.createUser({
      email,
      password,
      displayName: fullName,
    });

    await auth.setCustomUserClaims(userRecord.uid, { role: "officer" }).catch(() => {});

    await db.collection("users").doc(userRecord.uid).set({
      fullName,
      email,
      role: "officer",
      department: department || "General Department",
      createdAt: admin.firestore ? admin.firestore.FieldValue.serverTimestamp() : new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });

    return res.status(201).json({
      success: true,
      uid: userRecord.uid,
      email,
      role: "officer",
      message: "Municipal officer account created.",
    });
  } catch (err) {
    console.error("Create officer error:", err);
    return res.status(500).json({ error: "Failed to create officer account", message: err.message });
  }
});

// 8. General API Status
app.get("/api/v1/status", (req, res) => {
  res.status(200).json({
    status: "Operational",
    backendVersion: "1.1.0",
    firebaseProject: "civic-ai-97ef1",
    endpoints: {
      complaints: "/api/v1/complaints",
      create_complaint: "POST /api/v1/complaints",
      update_status: "PATCH /api/v1/complaints/:id/status",
      assign_officer: "PATCH /api/v1/complaints/:id/assign",
      recalculate_priorities: "POST /api/v1/complaints/recalculate-priorities",
      priority_config: "GET /api/v1/complaints/priority-config",
      analytics_stats: "/api/v1/analytics/stats",
    },
  });
});

// 404 Handler
app.use((req, res) => {
  res.status(404).json({ error: "Endpoint not found", path: req.originalUrl });
});

// Global Error Handler
app.use((err, req, res, next) => {
  console.error("Backend Error:", err);
  res.status(500).json({ error: "Internal Server Error", message: err.message });
});

// Background Scheduled Job: Refresh unresolved complaints' age-based scores every 30 minutes
const PRIORITY_REFRESH_INTERVAL_MS = 30 * 60 * 1000;
setInterval(async () => {
  if (!db) return;
  try {
    const snapshot = await db.collection("complaints").where("status", "in", ["Pending", "Assigned", "In Progress"]).get();
    if (snapshot.empty) return;

    const batch = db.batch();
    let count = 0;
    snapshot.docs.forEach((doc) => {
      const data = doc.data();
      const priorityResult = calculatePriorityScore({
        title: data.title,
        description: data.description,
        category: data.category,
        severity: data.severity,
        status: data.status,
        createdAt: data.createdAt,
        aiCategory: data.aiCategory,
        aiSeverity: data.aiSeverity,
        aiConfidence: data.aiConfidence,
      });

      batch.update(doc.ref, {
        priorityScore: priorityResult.priorityScore,
        priorityLevel: priorityResult.priorityLevel,
        priorityFactors: priorityResult.priorityFactors,
        priorityReason: priorityResult.priorityReason,
        priorityReasons: priorityResult.priorityReasons,
        priorityCalculatedAt: priorityResult.priorityCalculatedAt,
      });
      count++;
    });

    if (count > 0) {
      await batch.commit();
      console.log(`[Scheduled Priority Refresh] Updated ${count} active complaints.`);
    }
  } catch (err) {
    console.warn("[Scheduled Priority Refresh] Notice:", err.message);
  }
}, PRIORITY_REFRESH_INTERVAL_MS);

// Start Server
app.listen(PORT, () => {
  console.log(`====================================================`);
  console.log(`🔥 Civic Issue Backend Running with Firebase Cloud`);
  console.log(`📍 Port: http://localhost:${PORT}`);
  console.log(`📋 Complaints: http://localhost:${PORT}/api/v1/complaints`);
  console.log(`⭐ Priority Recalculate: http://localhost:${PORT}/api/v1/complaints/recalculate-priorities`);
  console.log(`📊 Analytics: http://localhost:${PORT}/api/v1/analytics/stats`);
  console.log(`====================================================`);
});
