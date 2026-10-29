export type ComplaintCategory =
  | "Pothole"
  | "Garbage"
  | "Streetlight"
  | "Water Leakage"
  | "Drainage"
  | "Road Damage"
  | "Traffic Signal"
  | "Other";

export type ComplaintSeverity =
  | "Low"
  | "Medium"
  | "High";

export type ComplaintStatus =
  | "Pending"
  | "Assigned"
  | "In Progress"
  | "Resolved"
  | "Rejected";

export type PriorityLevel = "Critical" | "High" | "Medium" | "Low";

export interface PriorityFactors {
  severity: number;        // 0-100
  safetyRisk: number;      // 0-100
  affectedPeople: number;  // 0-100
  complaintAge: number;    // 0-100
  isSafetyOverride?: boolean;
  safetyRiskType?: "Confirmed" | "Reported" | "AI-Estimated";
}

export interface Complaint {
  id?: string;

  title: string;
  description: string;
  category: string;
  status: ComplaintStatus;
  severity: string;

  userId: string;

  assignedTo?: string;

  department?: string;

  recommendedOfficer?: string;

  // AI-Powered Priority Scoring Fields (0-100)
  priorityScore?: number;
  priorityLevel?: PriorityLevel;
  priorityFactors?: PriorityFactors;
  priorityReason?: string;
  priorityReasons?: string[];
  recommendedDepartment?: string;
  priorityCalculatedAt?: any;
  priorityNeedsReview?: boolean;
  priorityAlgorithmVersion?: string;
  isProvisional?: boolean;

  aiCategory?: string;
  aiSeverity?: "Low" | "Medium" | "High";
  aiConfidence?: number;
  isDuplicate?: boolean;
  aiSummary?: string;

  createdAt?: any;
  updatedAt?: any;
  imageUrl?: string;

  location: {
    latitude: number;
    longitude: number;
    area?: string;
  };
}
