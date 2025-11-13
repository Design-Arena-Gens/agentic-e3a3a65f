import { randomUUID } from "crypto";
import { GenerationRequest, SceneBeat, Storyboard } from "@/types/video";

const MOOD_TO_SOUNDTRACK: Record<
  GenerationRequest["mood"],
  { bpm: [number, number]; instrumentation: string[]; adjectives: string[] }
> = {
  inspiring: {
    bpm: [96, 110],
    instrumentation: ["warm pads", "punchy drums", "uplifting plucks"],
    adjectives: ["soaring", "uplifting", "empowering"],
  },
  dramatic: {
    bpm: [78, 92],
    instrumentation: ["cinematic strings", "taikos", "dark synth brass"],
    adjectives: ["tense", "cinematic", "edge-of-seat"],
  },
  playful: {
    bpm: [108, 122],
    instrumentation: ["bouncy synths", "hand claps", "glittering keys"],
    adjectives: ["whimsical", "bright", "fun"],
  },
  calming: {
    bpm: [70, 84],
    instrumentation: ["ambient pads", "piano", "subtle percussion"],
    adjectives: ["serene", "gentle", "dreamlike"],
  },
};

const VISUAL_STYLES: Record<
  GenerationRequest["visualStyle"],
  { lens: string[]; cameraMotion: string[] }
> = {
  cinematic: {
    lens: ["Anamorphic 35mm", "Full-frame Prime", "Zeiss Supreme Prime"],
    cameraMotion: [
      "slow push-in",
      "dolly with parallax",
      "handheld micro-shake",
      "sweeping crane move",
    ],
  },
  explainer: {
    lens: ["Ortho graphic", "35mm documentary", "Virtual studio lens"],
    cameraMotion: [
      "steady pan",
      "smooth zoom",
      "dynamic infographic reveal",
    ],
  },
  documentary: {
    lens: ["Classic 50mm", "Handheld 35mm", "Macro detail"],
    cameraMotion: [
      "handheld tracking",
      "archival parallax",
      "slow observational pan",
    ],
  },
  social: {
    lens: ["Vertical 24mm", "Selfie cam", "FPV"],
    cameraMotion: [
      "snappy punch-in",
      "vertical swipe transition",
      "handheld reveal",
    ],
  },
  product: {
    lens: ["Macro cine 85mm", "Product hero 50mm", "Tabletop 24mm"],
    cameraMotion: [
      "360 orbit",
      "tabletop slider",
      "micro rack focus",
      "hero angle tilt",
    ],
  },
};

const COLOR_PRESETS: Array<[string, string]> = [
  ["#0f172a", "#1d4ed8"],
  ["#3b0764", "#c026d3"],
  ["#022c22", "#16a34a"],
  ["#7f1d1d", "#ef4444"],
  ["#111827", "#4b5563"],
  ["#1f2937", "#facc15"],
  ["#0c4a6e", "#38bdf8"],
  ["#312e81", "#818cf8"],
];

const OVERLAY_SUGGESTIONS = [
  "Animated lower thirds introducing main concept",
  "Kinetic typography punctuating key phrases",
  "Subtle particle effects as transitions",
  "Masking reveal of main subject synced to beat",
  "Soft light leaks to accent emotional beats",
  "Split-screen comparisons highlighting benefits",
];

const BROLL_KEYWORDS = [
  "macro texture details",
  "dynamic aerial shots",
  "human interaction moments",
  "dramatic lighting cutaways",
  "product in real context",
  "slow motion emphasis shots",
  "ambient environment b-roll",
  "title-safe whitespace shots",
];

function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max);
}

function slugify(text: string) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function splitIntoScenes(prompt: string, targetScenes: number) {
  const sentences = prompt
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);

  if (sentences.length === 0) {
    return [prompt.trim()];
  }

  if (sentences.length <= targetScenes) {
    return sentences;
  }

  const chunkSize = Math.ceil(sentences.length / targetScenes);
  const chunks: string[] = [];
  for (let i = 0; i < sentences.length; i += chunkSize) {
    chunks.push(sentences.slice(i, i + chunkSize).join(" "));
  }
  return chunks;
}

function createSceneBeats(
  request: GenerationRequest,
  sceneTexts: string[],
  paletteSeed: number,
): SceneBeat[] {
  const durationPerScene =
    request.durationSeconds / clamp(sceneTexts.length, 3, 8);

  return sceneTexts.map((text, index) => {
    const palette = COLOR_PRESETS[(paletteSeed + index) % COLOR_PRESETS.length];
    const keywords = text
      .replace(/[^\w\s]/g, "")
      .split(/\s+/)
      .filter(Boolean);
    const { lens, cameraMotion } = VISUAL_STYLES[request.visualStyle];

    const beatPurpose: SceneBeat["beatPurpose"] =
      index === 0
        ? "hook"
        : index === sceneTexts.length - 1
          ? "cta"
          : index < sceneTexts.length / 2
            ? "build"
            : "payoff";

    const cameraMotionChoice =
      cameraMotion[(paletteSeed + index * 3) % cameraMotion.length];
    const lensChoice = lens[(paletteSeed + index * 5) % lens.length];

    return {
      id: `${index}-${slugify(text).slice(0, 16)}`,
      headline: text.length > 64 ? text.slice(0, 61) + "…" : text,
      narration: text,
      visualPrompt: [
        request.visualStyle,
        request.mood,
        lensChoice,
        cameraMotionChoice,
        text,
      ].join(", "),
      keywords: keywords.slice(0, 10),
      duration: Number(durationPerScene.toFixed(2)),
      palette,
      lens: lensChoice,
      cameraMotion: cameraMotionChoice,
      beatPurpose,
    };
  });
}

export function buildStoryboard(request: GenerationRequest): Storyboard {
  const trimmedPrompt = request.prompt.trim();
  const targetScenes = clamp(
    Math.round(request.durationSeconds / 6),
    3,
    7,
  );
  const sceneTexts = splitIntoScenes(trimmedPrompt, targetScenes);
  const paletteSeed = Math.abs(
    Array.from(trimmedPrompt).reduce((acc, char) => acc + char.charCodeAt(0), 0),
  );
  const scenes = createSceneBeats(request, sceneTexts, paletteSeed);

  const moodConfig = MOOD_TO_SOUNDTRACK[request.mood];
  const bpmRange = moodConfig.bpm;
  const avgBpm = Math.round((bpmRange[0] + bpmRange[1]) / 2);

  const summary =
    trimmedPrompt.length > 160
      ? `${trimmedPrompt.slice(0, 157)}…`
      : trimmedPrompt;

  return {
    prompt: trimmedPrompt,
    summary,
    hook: scenes[0]?.headline ?? summary,
    closingRemark:
      scenes[scenes.length - 1]?.headline ??
      "Close with a compelling call-to-action.",
    soundtrack: {
      mood: moodConfig.adjectives.join(", "),
      bpm: avgBpm,
      instrumentation: moodConfig.instrumentation,
    },
    metadata: {
      aspectRatio: request.aspectRatio,
      durationSeconds: Math.round(scenes.reduce((acc, s) => acc + s.duration, 0)),
      voice: request.voice,
      visualStyle: request.visualStyle,
      mood: request.mood,
      createdAtIso: new Date().toISOString(),
      requestId: randomUUID(),
    },
    scenes,
    bRollSuggestions: BROLL_KEYWORDS.slice(0, 6),
    overlaySuggestions: OVERLAY_SUGGESTIONS.slice(0, 5),
  };
}
