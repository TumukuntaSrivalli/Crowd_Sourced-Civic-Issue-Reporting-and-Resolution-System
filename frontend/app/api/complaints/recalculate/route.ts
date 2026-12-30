import { NextResponse } from "next/server";
import { refreshAllComplaintsPriority } from "@/services/complaintService";

export async function POST(req: Request) {
  const cronSecret = process.env.CRON_SECRET;
  const authHeader = req.headers.get("authorization") || "";

  // Require a configured shared secret for server-triggered batch recalculations
  if (!cronSecret || authHeader !== `Bearer ${cronSecret}`) {
    return NextResponse.json(
      {
        error: "Unauthorized",
        message: "This endpoint requires a valid administrative Bearer token.",
      },
      { status: 401 }
    );
  }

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
