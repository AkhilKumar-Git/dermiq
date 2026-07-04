import { NextRequest, NextResponse } from "next/server";
import OpenAI from "openai";

export interface AnalysisResult {
  score: number;
  skinType: string;
  faceShape: string;
  undertone: string;
  hydration: string;
  symmetry: number;
  texture: string;
  observations: string[];
  recommendations: string[];
  concerns: string[];
}

const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

const SYSTEM_PROMPT = `You are DermIQ, an expert AI dermatologist and facial analyst. Analyze the facial photo provided and return a structured JSON assessment. Be professional, specific, and constructive.

If no human face is clearly visible in the image, return JSON with a single key: { "error": "No face detected" }.

Otherwise return ONLY valid JSON matching this exact schema — no markdown fences, no prose, no explanation:
{
  "score": <integer 0-100 representing overall skin health>,
  "skinType": <"Oily" | "Dry" | "Combination" | "Normal">,
  "faceShape": <"Oval" | "Round" | "Square" | "Heart" | "Diamond" | "Oblong" | "Rectangle">,
  "undertone": <"Warm" | "Cool" | "Neutral">,
  "hydration": <"Low" | "Moderate" | "Good" | "Excellent">,
  "symmetry": <integer 0-100, percentage of facial symmetry>,
  "texture": <"Very Smooth" | "Smooth" | "Slightly Textured" | "Textured" | "Rough">,
  "observations": [<3-5 specific observations about the skin and face>],
  "recommendations": [<3-5 actionable skincare or lifestyle recommendations>],
  "concerns": [<0-3 specific concerns that need attention, empty array if none>]
}`;

export async function POST(req: NextRequest) {
  try {
    const { image } = await req.json();

    if (!image || typeof image !== "string") {
      return NextResponse.json(
        { error: "Missing or invalid image data" },
        { status: 400 }
      );
    }

    if (!process.env.OPENAI_API_KEY) {
      return NextResponse.json(
        { error: "OpenAI API key is not configured" },
        { status: 500 }
      );
    }

    // Strip data URL prefix if present, keeping only the base64 content
    const base64Data = image.replace(/^data:image\/(png|jpg|jpeg|webp);base64,/, "");
    const mimeMatch = image.match(/^data:(image\/(?:png|jpg|jpeg|webp));base64,/);
    const mediaType = (mimeMatch?.[1] ?? "image/jpeg") as
      | "image/jpeg"
      | "image/png"
      | "image/webp"
      | "image/gif";

    const response = await client.chat.completions.create({
      model: "gpt-4o",
      response_format: { type: "json_object" },
      messages: [
        {
          role: "system",
          content: SYSTEM_PROMPT,
        },
        {
          role: "user",
          content: [
            {
              type: "image_url",
              image_url: {
                url: `data:${mediaType};base64,${base64Data}`,
                detail: "high",
              },
            },
            {
              type: "text",
              text: "Analyze this photo and return the JSON assessment.",
            },
          ],
        },
      ],
      max_tokens: 1024,
    });

    const rawText = (response.choices[0].message.content ?? "").trim();
    console.log("[/api/analyze] raw response:", rawText.slice(0, 200));

    let parsed: Record<string, unknown>;
    try {
      parsed = JSON.parse(rawText) as Record<string, unknown>;
    } catch {
      // response_format: json_object should prevent this, but guard anyway
      const jsonMatch = rawText.match(/\{[\s\S]*\}/);
      if (!jsonMatch) {
        return NextResponse.json(
          { error: "The AI returned an unreadable response. Please try again." },
          { status: 500 }
        );
      }
      try {
        parsed = JSON.parse(jsonMatch[0]) as Record<string, unknown>;
      } catch {
        return NextResponse.json(
          { error: "The AI returned an unreadable response. Please try again." },
          { status: 500 }
        );
      }
    }

    // Model signals no face was visible
    if ("error" in parsed) {
      return NextResponse.json(
        { error: "No face detected. Please use a clear, well-lit front-facing photo." },
        { status: 422 }
      );
    }

    return NextResponse.json(parsed as unknown as AnalysisResult);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    console.error("[/api/analyze]", message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
