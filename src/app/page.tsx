'use client';

import { useState } from "react";
import { PromptForm, type PromptFormValues } from "@/components/prompt-form";
import { StoryboardView } from "@/components/storyboard-view";
import { VideoComposer } from "@/components/video-composer";
import type { Storyboard } from "@/types/video";

export default function Home() {
  const [storyboard, setStoryboard] = useState<Storyboard | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = async (values: PromptFormValues) => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const payload = await response.json();
      if (!response.ok) {
        throw new Error(payload.error ?? "Unable to generate storyboard.");
      }
      setStoryboard(payload.storyboard);
    } catch (err) {
      console.error("[home] generation failed", err);
      setStoryboard(null);
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 text-zinc-50">
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_top,_rgba(129,140,248,0.25),_transparent_50%)]" />
      <div className="absolute inset-0 -z-20 bg-[radial-gradient(circle_at_center,_rgba(236,72,153,0.14),_transparent_55%)]" />
      <div className="relative mx-auto flex w-full max-w-6xl flex-col gap-16 px-4 pb-24 pt-20 sm:px-8 md:px-12">
        <header className="flex flex-col gap-10 text-center md:gap-12">
          <div className="inline-flex items-center justify-center gap-2 self-center rounded-full border border-white/20 px-4 py-2 text-xs uppercase tracking-[0.3em] text-indigo-200/80">
            <span className="h-2 w-2 rounded-full bg-pink-400 shadow-[0_0_10px_rgba(236,72,153,0.8)]" />
            PromptFlow Studio
            <span className="font-normal text-indigo-100/70">
              AI text → video
            </span>
          </div>
          <h1 className="text-balance text-4xl font-semibold leading-tight text-white sm:text-5xl md:text-6xl">
            Convert any idea into a polished video storyboard and instant motion
            prototype in minutes.
          </h1>
          <p className="mx-auto max-w-2xl text-pretty text-base leading-relaxed text-indigo-100/80 sm:text-lg">
            PromptFlow turns briefs, scripts, and meeting notes into scene-by-scene
            direction, complete with camera moves, motion cues, and an
            auto-rendered WebM preview you can download or share.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4 text-xs uppercase tracking-[0.3em] text-indigo-200/70">
            <span className="rounded-full border border-white/20 px-4 py-2">
              Storyboard intelligence
            </span>
            <span className="rounded-full border border-white/20 px-4 py-2">
              Realtime WebGL render
            </span>
            <span className="rounded-full border border-white/20 px-4 py-2">
              Export-ready scripts
            </span>
          </div>
        </header>

        <PromptForm onGenerate={handleGenerate} loading={loading} />

        {error && (
          <p className="rounded-2xl border border-rose-500/30 bg-rose-500/10 p-4 text-sm text-rose-200">
            {error}
          </p>
        )}

        {storyboard ? (
          <>
            <StoryboardView storyboard={storyboard} />
            <VideoComposer storyboard={storyboard} />
          </>
        ) : (
          <section className="grid gap-6 rounded-3xl border border-white/10 bg-white/10 p-8 shadow-xl shadow-indigo-500/10 backdrop-blur md:grid-cols-3">
            <FeatureCard
              title="Scene intelligence"
              description="Automatic beat breakdown, motion direction, and color language tuned to your briefing style."
              metric="+68%"
              metricLabel="Faster creative iteration"
            />
            <FeatureCard
              title="Browser-native rendering"
              description="Generate downloadable motion previews directly in your browser with zero GPU dependencies."
              metric="WebM"
              metricLabel="High-quality HFR export"
            />
            <FeatureCard
              title="Ready for TTS & editing"
              description="Narration scripts align with pacing cues so you can plug into ElevenLabs, PlayHT, Descript, or your DAW."
              metric="60s"
              metricLabel="From prompt to draft"
            />
          </section>
        )}

        <section className="grid gap-6 rounded-3xl border border-white/10 bg-gradient-to-br from-indigo-500/30 via-purple-500/20 to-pink-500/30 p-8 text-sm text-indigo-50 shadow-lg shadow-purple-500/20 backdrop-blur md:grid-cols-3">
          <InfoStat
            heading="Multi-channel output"
            detail="Landscape, vertical, and square formats adapt instantly. Keep the same prompt and ship everywhere."
          />
          <InfoStat
            heading="Voice-first scripting"
            detail="Narration options match tone and pacing. Copy scripts into your favorite voice generator in one click."
          />
          <InfoStat
            heading="Integrations ready"
            detail="Bring in Pika, Runway, or Luma via API keys to swap the preview with a production-grade render pipeline."
          />
        </section>
      </div>
    </main>
  );
}

interface FeatureCardProps {
  title: string;
  description: string;
  metric: string;
  metricLabel: string;
}

function FeatureCard({
  title,
  description,
  metric,
  metricLabel,
}: FeatureCardProps) {
  return (
    <article className="flex flex-col gap-4 rounded-2xl border border-white/10 bg-black/40 p-6 shadow-inner shadow-black/30 transition hover:-translate-y-1 hover:shadow-xl hover:shadow-indigo-500/30">
      <h3 className="text-lg font-semibold text-white">{title}</h3>
      <p className="text-sm text-indigo-100/80">{description}</p>
      <div className="mt-auto">
        <span className="block text-3xl font-bold text-indigo-100">{metric}</span>
        <span className="text-xs uppercase tracking-[0.3em] text-indigo-200/70">
          {metricLabel}
        </span>
      </div>
    </article>
  );
}

interface InfoStatProps {
  heading: string;
  detail: string;
}

function InfoStat({ heading, detail }: InfoStatProps) {
  return (
    <article className="flex flex-col gap-3 rounded-2xl border border-white/20 bg-white/10 p-6 shadow-lg shadow-black/20 transition hover:-translate-y-1 hover:border-white/40">
      <h3 className="text-base font-semibold uppercase tracking-[0.3em] text-white">
        {heading}
      </h3>
      <p className="text-sm text-indigo-50/90">{detail}</p>
    </article>
  );
}
