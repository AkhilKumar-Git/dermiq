import { NextRequest, NextResponse } from "next/server";
import OpenAI from "openai";

export interface PaletteColor {
  name: string;
  hex: string;
  role: "primary" | "accent" | "neutral";
}

export interface Outfit {
  title: string;
  description: string;
  items: string[];
  imageUrl?: string; // base64 data URL from gpt-image-1
}

export interface WardrobeResult {
  colorPalette: PaletteColor[];
  outfits: Outfit[];
  avoidColors: string[];
  tips: string[];
  detectedUndertone?: string; // when face photo was analyzed
  detectedSkinTone?: string;
}

const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

// ─── Prompt builders ──────────────────────────────────────────────────────────

function buildVisionPrompt(occasion: string, styleVibes: string[]) {
  return `You are DermIQ's expert AI wardrobe stylist and dermatologist. You will analyze the person's face in the image to determine their skin tone and undertone, then generate personalized style recommendations.

From the face photo, identify:
- Skin tone (e.g. Fair, Light, Medium, Tan, Deep)
- Undertone (Warm, Cool, or Neutral)
- Any notable complexion characteristics

Then generate wardrobe recommendations for:
- Occasion: ${occasion}
- Style vibe: ${styleVibes.length > 0 ? styleVibes.join(", ") : "Classic"}

Return ONLY valid JSON matching this schema (no markdown, no explanation):
{
  "detectedSkinTone": "<skin tone observed>",
  "detectedUndertone": "<Warm|Cool|Neutral>",
  "colorPalette": [
    { "name": "<color name>", "hex": "<valid 6-digit hex>", "role": "<primary|accent|neutral>" }
  ],
  "outfits": [
    { "title": "<outfit name>", "description": "<2-sentence description>", "items": ["<item>", ...] }
  ],
  "avoidColors": ["<color>", ...],
  "tips": ["<tip>", ...]
}

Rules:
- colorPalette: exactly 6 colors that genuinely flatter the detected skin tone/undertone for the occasion
- outfits: exactly 3 complete, wearable outfits for the stated occasion
- avoidColors: 3-4 colors that clash with the detected undertone
- tips: 4 actionable styling tips based on the face analysis
- All hex values must be valid 6-digit CSS hex colors`;
}

function buildTextPrompt(occasion: string, styleVibes: string[], undertone: string, skinType: string) {
  return `You are DermIQ's AI wardrobe stylist. Generate personalized style recommendations.

User profile:
- Occasion: ${occasion}
- Style vibes: ${styleVibes.join(", ")}
- Skin undertone: ${undertone || "Unknown"}
- Skin type: ${skinType || "Unknown"}

Return ONLY valid JSON (no markdown, no explanation):
{
  "colorPalette": [
    { "name": "<color name>", "hex": "<valid 6-digit hex>", "role": "<primary|accent|neutral>" }
  ],
  "outfits": [
    { "title": "<outfit name>", "description": "<2-sentence description>", "items": ["<item>", ...] }
  ],
  "avoidColors": ["<color>", ...],
  "tips": ["<tip>", ...]
}

Rules:
- colorPalette: exactly 6 colors that flatter the user's undertone for this occasion
- outfits: exactly 3 complete outfits
- avoidColors: 3-4 colors to avoid
- tips: 4 actionable tips
- All hex values must be valid 6-digit CSS hex colors`;
}

function buildImagePrompt(outfit: Outfit, palette: PaletteColor[], styleVibes: string[]) {
  const colors = palette
    .filter((c) => c.role === "primary" || c.role === "accent")
    .slice(0, 3)
    .map((c) => c.name)
    .join(", ");

  return `Fashion editorial flat-lay on a clean white background. ${outfit.title}: ${outfit.items.join(", ")}. Color palette featuring ${colors}. Style: ${styleVibes.join(", ")}. Professional studio lighting, high-end fashion photography, no people, no faces, no text.`;
}

// ─── Route handler ────────────────────────────────────────────────────────────

export async function POST(req: NextRequest) {
  try {
    const body = await req.json() as {
      occasion: string;
      styleVibes?: string[];
      undertone?: string;
      skinType?: string;
      image?: string; // base64 data URL from face photo
    };

    const { occasion, styleVibes = [], undertone = "", skinType = "", image } = body;

    if (!occasion) {
      return NextResponse.json({ error: "occasion is required" }, { status: 400 });
    }
    if (!process.env.OPENAI_API_KEY) {
      return NextResponse.json({ error: "OpenAI API key is not configured" }, { status: 500 });
    }

    // ── Step 1: Get text recommendations (with vision if photo provided) ──────
    let rawText: string;

    if (image) {
      const mimeMatch = image.match(/^data:(image\/(?:png|jpe?g|webp));base64,/);
      const mediaType = (mimeMatch?.[1] ?? "image/jpeg") as "image/jpeg" | "image/png" | "image/webp";
      const base64Data = image.replace(/^data:image\/[^;]+;base64,/, "");

      const visionResponse = await client.chat.completions.create({
        model: "gpt-4o",
        response_format: { type: "json_object" },
        messages: [
          {
            role: "system",
            content: buildVisionPrompt(occasion, styleVibes),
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
                text: "Analyze my face and generate personalized wardrobe recommendations.",
              },
            ],
          },
        ],
        max_tokens: 1400,
      });
      rawText = visionResponse.choices[0].message.content ?? "{}";
    } else {
      const textResponse = await client.chat.completions.create({
        model: "gpt-4o",
        response_format: { type: "json_object" },
        messages: [
          { role: "system", content: buildTextPrompt(occasion, styleVibes, undertone, skinType) },
          { role: "user", content: "Generate my personalized wardrobe recommendations." },
        ],
        max_tokens: 1200,
      });
      rawText = textResponse.choices[0].message.content ?? "{}";
    }

    const recommendations = JSON.parse(rawText) as WardrobeResult;

    // ── Step 2: Generate outfit images in parallel with gpt-image-1 ───────────
    const outfitsWithImages = await Promise.all(
      (recommendations.outfits ?? []).map(async (outfit) => {
        try {
          const imgPrompt = buildImagePrompt(outfit, recommendations.colorPalette ?? [], styleVibes);
          const imgResponse = await client.images.generate({
            model: "gpt-image-1",
            prompt: imgPrompt,
            size: "1024x1024",
            quality: "low",
            n: 1,
          });
          const b64 = imgResponse.data?.[0]?.b64_json;
          return {
            ...outfit,
            imageUrl: b64 ? `data:image/png;base64,${b64}` : undefined,
          };
        } catch {
          // Image generation is best-effort — return outfit without image on failure
          return outfit;
        }
      })
    );

    return NextResponse.json({
      ...recommendations,
      outfits: outfitsWithImages,
    } as WardrobeResult);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    console.error("[/api/wardrobe]", message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
