import {
  collection,
  addDoc,
  getDoc,
  getDocs,
  doc,
  updateDoc,
  deleteDoc,
  query,
  where,
  serverTimestamp,
} from "firebase/firestore";

import { analyzeComplaintAI } from "@/services/aiService";
import db from "@/firebase/firestore";
import { Complaint } from "@/types/complaint";
import {
  calculatePriorityScore,
  recommendDepartment,
  ensurePriorityFields,
} from "@/utils/priorityScoring";

export const checkDuplicate = (
  newComplaint: string,
  existingComplaints: any[]
) => {
  return existingComplaints.some((c) =>
    c.description
      .toLowerCase()
      .includes(newComplaint.toLowerCase().slice(0, 20))
  );
};

const complaintsCollection = collection(db, "complaints");

export const assignComplaintToOfficer = async (
  complaintId: string,
  officerId: string
) => {
  const ref = doc(db, "complaints", complaintId);

  await updateDoc(ref, {
    assignedTo: officerId,
    status: "Assigned",
    updatedAt: serverTimestamp(),
  });
};

/**
 * Create a new complaint with verified server-calculated priority score.
 * Never trusts client-submitted priority scores.
 */
export const createComplaint = async (complaint: Complaint) => {
  // Strip any client-submitted priority scores to prevent tampering
  const {
    priorityScore: _ignoredScore,
    priorityLevel: _ignoredLevel,
    priorityFactors: _ignoredFactors,
    ...cleanComplaint
  } = complaint as any;

  // 1. Call server-side AI triage and priority evaluation
  const ai = await analyzeComplaintAI(
    cleanComplaint.title,
    cleanComplaint.description,
    cleanComplaint.imageUrl
  ).catch(() => null);

  const aiCategory = ai?.category || cleanComplaint.category || "Other";
  const aiSeverity = ai?.severity || cleanComplaint.severity || "Low";
  const aiConfidence = typeof ai?.confidence === "number" ? ai.confidence : 0.85;

  // 2. Validate/calculate deterministic priority score and factors on trusted backend/service
  const priorityResult = calculatePriorityScore({
    title: cleanComplaint.title,
    description: cleanComplaint.description,
    category: aiCategory,
    severity: aiSeverity,
    aiCategory,
    aiSeverity,
    aiConfidence,
    locationArea: cleanComplaint.location?.area,
    status: "Pending",
    createdAt: new Date().toISOString(),
  });

  const recommendedDept =
    ai?.recommendedDepartment ||
    recommendDepartment(aiCategory, cleanComplaint.title, cleanComplaint.description);

  const finalData = {
    ...cleanComplaint,
    category: aiCategory,
    severity: aiSeverity,
    status: cleanComplaint.status || "Pending",
    aiCategory,
    aiSeverity,
    aiConfidence,
    aiSummary: ai?.summary || cleanComplaint.description?.slice(0, 100) || "",
    isDuplicate: Boolean(ai?.isDuplicate),
    department: cleanComplaint.department || recommendedDept,
    recommendedDepartment: recommendedDept,

    // Priority Scoring fields
    priorityScore: priorityResult.priorityScore,
    priorityLevel: priorityResult.priorityLevel,
    priorityFactors: priorityResult.priorityFactors,
    priorityReason: priorityResult.priorityReason,
    priorityReasons: priorityResult.priorityReasons,
    priorityCalculatedAt: priorityResult.priorityCalculatedAt,
    priorityNeedsReview: priorityResult.priorityNeedsReview,
    priorityAlgorithmVersion: priorityResult.priorityAlgorithmVersion,
    isProvisional: priorityResult.isProvisional,

    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  const docRef = await addDoc(complaintsCollection, finalData);
  return docRef.id;
};

/**
 * Get complaint by ID with backward-compatible priority fields
 */
export const getComplaintById = async (
  id: string
): Promise<(Complaint & { id: string }) | null> => {
  const docRef = doc(db, "complaints", id);
  const docSnap = await getDoc(docRef);

  if (!docSnap.exists()) return null;

  const rawData = docSnap.data();
  const priorityData = ensurePriorityFields({ id: docSnap.id, ...rawData });

  return {
    id: docSnap.id,
    ...(rawData as Complaint),
    ...priorityData,
  };
};

/**
 * Get all complaints with backward-compatible priority fields
 */
export const getAllComplaints = async (): Promise<(Complaint & { id: string })[]> => {
  const snapshot = await getDocs(complaintsCollection);

  return snapshot.docs.map((docSnap) => {
    const rawData = docSnap.data();
    const priorityData = ensurePriorityFields({ id: docSnap.id, ...rawData });
    return {
      id: docSnap.id,
      ...(rawData as Complaint),
      ...priorityData,
    };
  });
};

/**
 * Get complaints submitted by a specific user
 */
export const getUserComplaints = async (
  userId: string
): Promise<(Complaint & { id: string })[]> => {
  const q = query(
    complaintsCollection,
    where("userId", "==", userId)
  );

  const snapshot = await getDocs(q);

  return snapshot.docs.map((docSnap) => {
    const rawData = docSnap.data();
    const priorityData = ensurePriorityFields({ id: docSnap.id, ...rawData });
    return {
      id: docSnap.id,
      ...(rawData as Complaint),
      ...priorityData,
    };
  });
};

/**
 * Update complaint and automatically recalculate priority score if assessment inputs change
 */
export const updateComplaint = async (
  complaintId: string,
  data: Partial<Complaint>
) => {
  const docRef = doc(db, "complaints", complaintId);

  // If relevant inputs changed, recalculate priority score
  let priorityUpdates: Partial<Complaint> = {};

  try {
    const currentDoc = await getDoc(docRef);
    if (currentDoc.exists()) {
      const current = currentDoc.data();
      const merged = { ...current, ...data };

      const recalculateNeeded =
        data.category !== undefined ||
        data.severity !== undefined ||
        data.status !== undefined ||
        data.title !== undefined ||
        data.description !== undefined;

      if (recalculateNeeded) {
        const priorityResult = calculatePriorityScore({
          title: merged.title,
          description: merged.description,
          category: merged.category,
          severity: merged.severity,
          status: merged.status,
          createdAt: merged.createdAt,
          aiCategory: merged.aiCategory,
          aiSeverity: merged.aiSeverity,
          aiConfidence: merged.aiConfidence,
        });

        const recDept = recommendDepartment(
          merged.category,
          merged.title,
          merged.description
        );

        priorityUpdates = {
          priorityScore: priorityResult.priorityScore,
          priorityLevel: priorityResult.priorityLevel,
          priorityFactors: priorityResult.priorityFactors,
          priorityReason: priorityResult.priorityReason,
          priorityReasons: priorityResult.priorityReasons,
          recommendedDepartment: recDept,
          priorityCalculatedAt: priorityResult.priorityCalculatedAt,
          priorityNeedsReview: priorityResult.priorityNeedsReview,
          isProvisional: priorityResult.isProvisional,
        };
      }
    }
  } catch (err) {
    console.warn("Could not recalculate priority on update, continuing:", err);
  }

  await updateDoc(docRef, {
    ...data,
    ...priorityUpdates,
    updatedAt: serverTimestamp(),
  });
};

/**
 * Delete complaint
 */
export const deleteComplaint = async (complaintId: string) => {
  const docRef = doc(db, "complaints", complaintId);
  await deleteDoc(docRef);
};

export const updateComplaintStatus = async (
  complaintId: string,
  status: "Pending" | "Assigned" | "In Progress" | "Resolved" | "Rejected"
) => {
  await updateComplaint(complaintId, { status });
};

export const getOfficerComplaints = async (
  userId: string
): Promise<(Complaint & { id: string })[]> => {
  const q = query(
    complaintsCollection,
    where("assignedTo", "==", userId),
    where("status", "in", ["Pending", "Assigned", "In Progress"])
  );

  const snapshot = await getDocs(q);

  return snapshot.docs.map((docSnap) => {
    const rawData = docSnap.data();
    const priorityData = ensurePriorityFields({ id: docSnap.id, ...rawData });
    return {
      id: docSnap.id,
      ...(rawData as Complaint),
      ...priorityData,
    };
  });
};

/**
 * Batch recalculate age component and priority scores for unresolved complaints
 */
export const refreshAllComplaintsPriority = async (): Promise<{ updated: number }> => {
  const snapshot = await getDocs(complaintsCollection);
  let updatedCount = 0;

  for (const docSnap of snapshot.docs) {
    const data = docSnap.data();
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

      const recDept = recommendDepartment(
        data.category,
        data.title,
        data.description
      );

      await updateDoc(doc(db, "complaints", docSnap.id), {
        priorityScore: priorityResult.priorityScore,
        priorityLevel: priorityResult.priorityLevel,
        priorityFactors: priorityResult.priorityFactors,
        priorityReason: priorityResult.priorityReason,
        priorityReasons: priorityResult.priorityReasons,
        recommendedDepartment: recDept,
        priorityCalculatedAt: priorityResult.priorityCalculatedAt,
        priorityNeedsReview: priorityResult.priorityNeedsReview,
        isProvisional: priorityResult.isProvisional,
        updatedAt: serverTimestamp(),
      });
      updatedCount++;
    }
  }

  return { updated: updatedCount };
};
