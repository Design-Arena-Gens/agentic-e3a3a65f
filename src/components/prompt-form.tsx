'use client';

import { useMemo, useState } from "react";
import type {
  AspectRatio,
  GenerationRequest,
  VisualStyle,
} from "@/types/video";

const PROMPT_SUGGESTIONS = [
  "Launch a 45-second cinematic video announcing our new smart fitness mirror that adapts to the user in real time.",
  "Create an inspiring social-first promo for a nonprofit clean water initiative focusing on community impact stories.",
  "Explain how our AI meeting copilot saves teams time, with clear steps, UI overlays, and upbeat energy.",
];

const STYLE_OPTIONS: Array<{ value: VisualStyle; label: string }> = [
  { value: "cinematic", label: "Cinematic Trailer" },
  { value: "explainer", label: "Explainer / Tutorial" },
  { value: "documentary", label: "Documentary" },
  { value: "social", label: "Social Vertical" },
  { value: "product", label: "Product Spotlight" },
];

const VOICE_OPTIONS = [
  "Warm Narrator",
  "Confident Guide",
  "Energetic Host",
  "Documentary",
  "Soothing Storyteller",
];

const ASPECT_OPTIONS: Array<{ value: AspectRatio; label: string }> = [
  { value: "16:9", label: "Landscape 16:9" },
  { value: "9:16", label: "Vertical 9:16" },
  { value: "1:1", label: "Square 1:1" },
];

const MOOD_OPTIONS: Array<{ value: GenerationRequest["mood"]; label: string }> =
  [
    { value: "inspiring", label: "Inspiring" },
    { value: "dramatic", label: "Dramatic" },
    { value: "playful", label: "Playful" },
    { value: "calming", label: "Calming" },
  ];

export interface PromptFormValues {
  prompt: string;
  visualStyle: VisualStyle;
  voice: string;
  durationSeconds: number;
  aspectRatio: AspectRatio;
  mood: GenerationRequest["mood"];
}

interface PromptFormProps {
  onGenerate: (values: PromptFormValues) => Promise<void>;
  loading: boolean;
}

export function PromptForm({ onGenerate, loading }: PromptFormProps) {
  const [prompt, setPrompt] = useState(PROMPT_SUGGESTIONS[0]);
  const [visualStyle, setVisualStyle] =
    useState<VisualStyle>("cinematic");
  const [durationSeconds, setDurationSeconds] = useState(45);
  const [voice, setVoice] = useState(VOICE_OPTIONS[0]);
  const [aspectRatio, setAspectRatio] = useState<AspectRatio>("16:9");
  const [mood, setMood] = useState<GenerationRequest["mood"]>("inspiring");

  const durationLabel = useMemo(() => {
    if (durationSeconds <= 30) return "Quick teaser";
    if (durationSeconds <= 60) return "Standard explainer";
    return "Deep dive";
  }, [durationSeconds]);

  return (
    <form
      className="relative flex w-full flex-col gap-6 rounded-3xl border border-zinc-800/20 bg-white/60 p-6 shadow-xl shadow-indigo-500/5 backdrop-blur-md transition hover:border-indigo-500/30 hover:shadow-indigo-400/20 dark:border-zinc-200/10 dark:bg-zinc-900/70 dark:hover:border-indigo-400/30"
      onSubmit={async (event) => {
        event.preventDefault();
        await onGenerate({
          prompt,
          visualStyle,
          voice,
          durationSeconds,
          aspectRatio,
          mood,
        });
      }}
    >
      <div className="flex flex-col gap-3">
        <label
          htmlFor="prompt"
          className="text-sm font-medium uppercase tracking-wide text-indigo-500"
        >
          1 · Describe your story
        </label>
        <textarea
          id="prompt"
          required
          spellCheck={false}
          value={prompt}
          onChange={(event) => setPrompt(event.target.value)}
          placeholder="Describe the visuals, emotion, and key beats for your video…"
          className="min-h-[160px] rounded-2xl border border-zinc-900/10 bg-white/70 p-4 text-base leading-relaxed text-zinc-900 outline-none transition focus:border-indigo-500/60 focus:ring-2 focus:ring-indigo-500/20 dark:border-zinc-200/10 dark:bg-zinc-950/70 dark:text-zinc-100"
        />
        <div className="flex flex-wrap gap-2">
          {PROMPT_SUGGESTIONS.map((suggestion) => (
            <button
              key={suggestion}
              type="button"
              onClick={() => setPrompt(suggestion)}
              className="rounded-full border border-zinc-900/10 px-4 py-2 text-sm text-zinc-600 transition hover:border-indigo-500/40 hover:text-indigo-500 dark:border-zinc-200/10 dark:text-zinc-300 dark:hover:text-indigo-300"
            >
              Use suggestion
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="flex flex-col gap-2 rounded-2xl border border-zinc-900/10 bg-white/80 p-4 dark:border-zinc-200/10 dark:bg-zinc-950/60">
          <span className="text-xs font-semibold uppercase tracking-[0.2em] text-zinc-500">
            2 · Visual Style
          </span>
          <div className="grid gap-2">
            {STYLE_OPTIONS.map((style) => (
              <label
                key={style.value}
                className={`flex cursor-pointer items-center justify-between rounded-xl border px-4 py-3 text-sm transition ${
                  visualStyle === style.value
                    ? "border-indigo-500/60 bg-indigo-500/10 text-indigo-600 dark:text-indigo-200"
                    : "border-transparent bg-zinc-100/40 text-zinc-700 hover:border-zinc-400/40 dark:bg-zinc-900/50 dark:text-zinc-200"
                }`}
              >
                <span>{style.label}</span>
                <input
                  type="radio"
                  name="style"
                  value={style.value}
                  checked={visualStyle === style.value}
                  onChange={() => setVisualStyle(style.value)}
                  className="accent-indigo-500"
                />
              </label>
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-3 rounded-2xl border border-zinc-900/10 bg-white/80 p-4 dark:border-zinc-200/10 dark:bg-zinc-950/60">
          <span className="text-xs font-semibold uppercase tracking-[0.2em] text-zinc-500">
            3 · Duration & Aspect
          </span>
          <label className="flex flex-col gap-2 text-sm text-zinc-700 dark:text-zinc-200">
            Length ({durationLabel})
            <input
              type="range"
              min={12}
              max={120}
              value={durationSeconds}
              onChange={(event) => setDurationSeconds(Number(event.target.value))}
              className="accent-indigo-500"
            />
            <span className="text-xs text-zinc-500">
              Target: {durationSeconds} seconds
            </span>
          </label>

          <label className="flex flex-col gap-2 text-sm text-zinc-700 dark:text-zinc-200">
            Aspect ratio
            <select
              value={aspectRatio}
              onChange={(event) =>
                setAspectRatio(event.target.value as AspectRatio)
              }
              className="rounded-xl border border-zinc-900/10 bg-white/90 px-3 py-2 text-sm text-zinc-800 focus:border-indigo-500/50 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-zinc-200/10 dark:bg-zinc-950/70 dark:text-zinc-100"
            >
              {ASPECT_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>

          <label className="flex flex-col gap-2 text-sm text-zinc-700 dark:text-zinc-200">
            Tone & Mood
            <select
              value={mood}
              onChange={(event) =>
                setMood(event.target.value as GenerationRequest["mood"])
              }
              className="rounded-xl border border-zinc-900/10 bg-white/90 px-3 py-2 text-sm text-zinc-800 focus:border-indigo-500/50 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-zinc-200/10 dark:bg-zinc-950/70 dark:text-zinc-100"
            >
              {MOOD_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>

      <div className="flex flex-col gap-3 rounded-2xl border border-zinc-900/10 bg-white/90 p-4 dark:border-zinc-200/10 dark:bg-zinc-950/70">
        <span className="text-xs font-semibold uppercase tracking-[0.2em] text-zinc-500">
          4 · Voice & delivery
        </span>
        <label className="flex flex-col gap-2 text-sm text-zinc-700 dark:text-zinc-200">
          Narrative voice
          <select
            value={voice}
            onChange={(event) => setVoice(event.target.value)}
            className="rounded-xl border border-zinc-900/10 bg-white/95 px-3 py-2 text-sm text-zinc-800 focus:border-indigo-500/50 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-zinc-200/10 dark:bg-zinc-950/80 dark:text-zinc-100"
          >
            {VOICE_OPTIONS.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </label>
        <p className="text-xs leading-relaxed text-zinc-500 dark:text-zinc-400">
          After generation, you can export the voiceover script or pair it with
          your preferred text-to-speech service for full production-ready output.
        </p>
      </div>

      <button
        type="submit"
        disabled={loading}
        className="group relative flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 px-6 py-3 text-base font-semibold text-white shadow-lg shadow-indigo-500/40 transition hover:-translate-y-0.5 hover:shadow-xl hover:shadow-purple-500/40 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {loading ? (
          <span className="flex items-center gap-2">
            <span className="h-2 w-2 animate-ping rounded-full bg-white" />
            Generating storyboard…
          </span>
        ) : (
          <>
            Generate storyboard
            <span className="transition group-hover:translate-x-1">→</span>
          </>
        )}
      </button>
    </form>
  );
}
