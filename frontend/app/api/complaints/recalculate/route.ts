import { NextResponse } from "next/server";
import { refreshAllComplaintsPriority } from "@/services/complaintService";

export async function POST() {
  try {
    const result = await refreshAllComplaintsPriority();
    return NextResponse.json({
      success: true,
      message: `Successfully refreshed priority scores for ${result.updated} open complaints.`,
      updated: result.updated,
      timestamp: new Date().toISOString(),
    });
  } catch (error: any) {
    console.error("Priority recalculation route error:", error);
    return NextResponse.json(
      { error: "Failed to recalculate complaint priorities", message: error.message },
      { status: 500 }
    );
  }
}

