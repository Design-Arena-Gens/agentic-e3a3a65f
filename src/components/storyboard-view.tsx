'use client';

import { useMemo } from "react";
import type { Storyboard } from "@/types/video";

interface StoryboardViewProps {
  storyboard: Storyboard;
}

export function StoryboardView({ storyboard }: StoryboardViewProps) {
  const totalDuration = useMemo(
    () => storyboard.scenes.reduce((acc, scene) => acc + scene.duration, 0),
    [storyboard.scenes],
  );

  return (
    <section className="flex w-full flex-col gap-6 rounded-3xl border border-indigo-500/20 bg-white/80 p-6 shadow-xl shadow-indigo-500/10 backdrop-blur dark:border-indigo-400/25 dark:bg-zinc-950/70">
      <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
        <div>
          <h2 className="text-2xl font-semibold text-zinc-900 dark:text-zinc-50">
            Story blueprint
          </h2>
          <p className="text-sm text-zinc-600 dark:text-zinc-300">
            {storyboard.summary}
          </p>
        </div>
        <div className="flex flex-wrap gap-2 text-xs uppercase tracking-[0.25em] text-zinc-500 dark:text-zinc-400">
          <span className="rounded-full border border-zinc-900/10 px-3 py-1 dark:border-zinc-200/20">
            {storyboard.metadata.aspectRatio}
          </span>
          <span className="rounded-full border border-zinc-900/10 px-3 py-1 dark:border-zinc-200/20">
            {totalDuration}s
          </span>
          <span className="rounded-full border border-zinc-900/10 px-3 py-1 dark:border-zinc-200/20">
            {storyboard.metadata.visualStyle}
          </span>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-2xl border border-zinc-900/10 bg-gradient-to-br from-indigo-500/10 via-transparent to-purple-500/10 p-4 dark:border-zinc-200/10">
          <h3 className="text-sm font-semibold uppercase tracking-[0.2em] text-indigo-500">
            Hook
          </h3>
          <p className="mt-2 text-base font-medium text-zinc-900 dark:text-zinc-50">
            {storyboard.hook}
          </p>
        </div>
        <div className="rounded-2xl border border-zinc-900/10 bg-gradient-to-br from-pink-500/10 via-transparent to-indigo-500/10 p-4 dark:border-zinc-200/10">
          <h3 className="text-sm font-semibold uppercase tracking-[0.2em] text-indigo-500">
            Call to action
          </h3>
          <p className="mt-2 text-base font-medium text-zinc-900 dark:text-zinc-50">
            {storyboard.closingRemark}
          </p>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.2fr,0.8fr]">
        <div className="flex flex-col gap-4">
          {storyboard.scenes.map((scene, index) => (
            <article
              key={scene.id}
              className="group relative overflow-hidden rounded-3xl border border-zinc-900/10 bg-white shadow-lg shadow-indigo-500/5 transition hover:-translate-y-1 hover:border-indigo-500/40 hover:shadow-xl hover:shadow-indigo-500/20 dark:border-zinc-200/10 dark:bg-zinc-950/80"
            >
              <div
                className="absolute inset-0 opacity-60 transition group-hover:opacity-80"
                style={{
                  background: `linear-gradient(135deg, ${scene.palette[0]}, ${scene.palette[1]})`,
                  maskImage:
                    "linear-gradient(180deg, rgba(0,0,0,0.25), rgba(0,0,0,0.8))",
                }}
              />
              <div className="relative flex flex-col gap-4 p-6">
                <header className="flex items-center justify-between text-xs uppercase tracking-[0.3em] text-white/80">
                  <span>Scene {index + 1}</span>
                  <span>{scene.duration}s — {scene.beatPurpose}</span>
                </header>
                <h4 className="text-xl font-semibold text-white drop-shadow-md">
                  {scene.headline}
                </h4>
                <p className="rounded-2xl bg-white/85 p-3 text-sm leading-relaxed text-zinc-800 shadow-md shadow-black/10 backdrop-blur-sm dark:bg-zinc-900/85 dark:text-zinc-100">
                  {scene.narration}
                </p>
                <footer className="flex flex-wrap gap-2 text-[11px] uppercase tracking-[0.2em] text-white/80">
                  <span className="rounded-full border border-white/40 px-3 py-1">
                    {scene.lens}
                  </span>
                  <span className="rounded-full border border-white/40 px-3 py-1">
                    {scene.cameraMotion}
                  </span>
                </footer>
              </div>
            </article>
          ))}
        </div>

        <aside className="flex flex-col gap-4">
          <div className="rounded-3xl border border-zinc-900/10 bg-white/80 p-5 dark:border-zinc-200/10 dark:bg-zinc-950/70">
            <h3 className="text-sm font-semibold uppercase tracking-[0.3em] text-indigo-500">
              Soundtrack Direction
            </h3>
            <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-300">
              Aim for a {storyboard.soundtrack.mood} score around{" "}
              <strong>{storyboard.soundtrack.bpm} bpm</strong> featuring{" "}
              {storyboard.soundtrack.instrumentation.join(", ")}.
            </p>
          </div>

          <div className="rounded-3xl border border-zinc-900/10 bg-white/80 p-5 dark:border-zinc-200/10 dark:bg-zinc-950/70">
            <h3 className="text-sm font-semibold uppercase tracking-[0.3em] text-indigo-500">
              B-roll Suggestions
            </h3>
            <ul className="mt-3 flex list-disc flex-col gap-2 pl-5 text-sm text-zinc-600 dark:text-zinc-300">
              {storyboard.bRollSuggestions.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>

          <div className="rounded-3xl border border-zinc-900/10 bg-white/80 p-5 dark:border-zinc-200/10 dark:bg-zinc-950/70">
            <h3 className="text-sm font-semibold uppercase tracking-[0.3em] text-indigo-500">
              Overlay Ideas
            </h3>
            <ul className="mt-3 flex list-disc flex-col gap-2 pl-5 text-sm text-zinc-600 dark:text-zinc-300">
              {storyboard.overlaySuggestions.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        </aside>
      </div>
    </section>
  );
}
