import { NextResponse } from "next/server";
import { buildStoryboard } from "@/lib/storyboard";
import {
  AspectRatio,
  GenerationRequest,
  VisualStyle,
} from "@/types/video";

const STYLE_OPTIONS: VisualStyle[] = [
  "cinematic",
  "explainer",
  "documentary",
  "social",
  "product",
];

const VOICES = [
  "Warm Narrator",
  "Confident Guide",
  "Energetic Host",
  "Documentary",
  "Soothing Storyteller",
];

const ASPECT_RATIOS: AspectRatio[] = ["16:9", "9:16", "1:1"];

const MOODS: GenerationRequest["mood"][] = [
  "inspiring",
  "dramatic",
  "playful",
  "calming",
];

function sanitizeDuration(durationSeconds: unknown): number {
  if (typeof durationSeconds === "number" && !Number.isNaN(durationSeconds)) {
    return Math.min(Math.max(durationSeconds, 12), 120);
  }
  if (typeof durationSeconds === "string") {
    const numeric = Number(durationSeconds);
    if (!Number.isNaN(numeric)) {
      return Math.min(Math.max(numeric, 12), 120);
    }
  }
  return 45;
}

export async function POST(request: Request) {
  try {
    const payload = await request.json();

    const prompt = typeof payload.prompt === "string" ? payload.prompt : "";
    if (!prompt.trim()) {
      return NextResponse.json(
        { error: "Please provide a descriptive prompt for the video." },
        { status: 400 },
      );
    }

    const visualStyle: VisualStyle = STYLE_OPTIONS.includes(payload.visualStyle)
      ? payload.visualStyle
      : "cinematic";

    const voice =
      typeof payload.voice === "string" && VOICES.includes(payload.voice)
        ? payload.voice
        : VOICES[0];

    const aspectRatio: AspectRatio = ASPECT_RATIOS.includes(payload.aspectRatio)
      ? payload.aspectRatio
      : "16:9";

    const mood: GenerationRequest["mood"] = MOODS.includes(payload.mood)
      ? payload.mood
      : "inspiring";

    const durationSeconds = sanitizeDuration(payload.durationSeconds);

    const generationRequest: GenerationRequest = {
      prompt,
      visualStyle,
      voice,
      durationSeconds,
      aspectRatio,
      mood,
    };

    const storyboard = buildStoryboard(generationRequest);

    return NextResponse.json({
      storyboard,
      supportsRealtimeVideo:
        typeof (globalThis as unknown as { MediaRecorder?: unknown })
          .MediaRecorder !== "undefined",
      availableIntegrations: {
        replicate: Boolean(process.env.REPLICATE_API_TOKEN),
      },
    });
  } catch (error) {
    console.error("[generate] failed", error);
    return NextResponse.json(
      { error: "Unable to process your request right now. Please try again." },
      { status: 500 },
    );
  }
}
