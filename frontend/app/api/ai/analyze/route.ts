import { NextResponse } from "next/server";
import OpenAI from "openai";
import {
  calculatePriorityScore,
  recommendDepartment,
} from "@/utils/priorityScoring";

export async function POST(req: Request) {
  try {
    const { title, description, imageUrl, reportedAffectedPeople, locationArea } =
      await req.json();

    const apiKey = process.env.OPENAI_API_KEY;

    let aiCategory = "Other";
    let aiSeverity = "Medium";
    let aiConfidence = 0.85;
    let aiSummary = "";
    let isDuplicate = false;

    // Call OpenAI if API key is provided
    if (apiKey) {
      try {
        const openai = new OpenAI({ apiKey });

        const messages: any[] = [
          {
            role: "system",
            content:
              "You are an AI system for municipal civic issue triage and public safety detection. Return ONLY JSON.",
          },
          {
            role: "user",
            content: [
              {
                type: "text",
                text: `
Analyze this civic complaint:

Title: ${title}
Description: ${description}

Return JSON only:
{
  "category": "Pothole | Garbage | Water Leakage | Streetlight | Drainage | Traffic Signal | Other",
  "severity": "Low | Medium | High",
  "confidence": 0-1,
  "summary": "short explanation of the issue and potential safety risks",
  "isDuplicate": false
}
`,
              },
            ],
          },
        ];

        if (imageUrl) {
          messages[1].content.push({
            type: "image_url",
            image_url: { url: imageUrl },
          });
        }

        const response = await openai.chat.completions.create({
          model: "gpt-4o-mini",
          messages,
          temperature: 0.2,
        });

        const content = response.choices[0]?.message?.content;
        const parsed = JSON.parse(content || "{}");

        if (parsed.category) aiCategory = parsed.category;
        if (parsed.severity) aiSeverity = parsed.severity;
        if (typeof parsed.confidence === "number") aiConfidence = parsed.confidence;
        if (parsed.summary) aiSummary = parsed.summary;
        if (typeof parsed.isDuplicate === "boolean") isDuplicate = parsed.isDuplicate;
      } catch (openAiErr) {
        console.warn("OpenAI API call failed or timed out, applying deterministic triage:", openAiErr);
        // Fall back gracefully to deterministic keyword-based analysis
        aiSummary = description ? description.slice(0, 100) : "Civic issue recorded for review.";
      }
    } else {
      aiSummary = description ? description.slice(0, 100) : "Civic issue recorded for review.";
    }

    // Server-side deterministic priority calculation
    const priorityResult = calculatePriorityScore({
      title,
      description,
      category: aiCategory,
      severity: aiSeverity,
      aiCategory,
      aiSeverity,
      aiConfidence,
      reportedAffectedPeople,
      locationArea,
      status: "Pending",
      createdAt: new Date().toISOString(),
    });

    const recommendedDept = recommendDepartment(aiCategory, title, description);

    return NextResponse.json({
      category: aiCategory,
      severity: aiSeverity,
      confidence: aiConfidence,
      summary: aiSummary,
      isDuplicate,
      department: recommendedDept,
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
    });
  } catch (error: any) {
    console.error("AI Triage route error:", error);

    // Safe fallback with transparent provisional scoring
    const fallbackScore = calculatePriorityScore({
      title: "Civic Issue",
      description: "Pending administrative review.",
      severity: "Medium",
      status: "Pending",
      createdAt: new Date().toISOString(),
    });

    return NextResponse.json({
      category: "Other",
      severity: "Medium",
      confidence: 0.5,
      summary: "Civic issue recorded for administrative triage.",
      isDuplicate: false,
      department: "Department Review Required",
      recommendedDepartment: "Department Review Required",
      priorityScore: fallbackScore.priorityScore,
      priorityLevel: fallbackScore.priorityLevel,
      priorityFactors: fallbackScore.priorityFactors,
      priorityReason: fallbackScore.priorityReason,
      priorityReasons: fallbackScore.priorityReasons,
      priorityCalculatedAt: fallbackScore.priorityCalculatedAt,
      priorityNeedsReview: true,
      priorityAlgorithmVersion: "1.0.0",
      isProvisional: true,
    });
  }
}
