'use client';

import { useCallback, useMemo, useRef, useState } from "react";
import type { Storyboard } from "@/types/video";

const FPS = 30;
const MIME_TYPES = [
  "video/webm;codecs=vp9",
  "video/webm;codecs=vp8",
  "video/webm",
] as const;

interface VideoComposerProps {
  storyboard: Storyboard;
}

export function VideoComposer({ storyboard }: VideoComposerProps) {
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [isRendering, setIsRendering] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isSupported] = useState(() => {
    if (typeof window === "undefined") return false;
    return typeof window.MediaRecorder !== "undefined";
  });

  const totalDuration = useMemo(
    () => storyboard.scenes.reduce((acc, scene) => acc + scene.duration, 0),
    [storyboard.scenes],
  );

  const renderVideo = useCallback(async () => {
    if (!isSupported) {
      setError(
        "Your browser does not support MediaRecorder, which is required for on-device rendering.",
      );
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) {
      setError("Canvas context is unavailable.");
      return;
    }

    setIsRendering(true);
    setError(null);
    setProgress(0);

    try {
      const blob = await renderStoryboardToVideo({
        storyboard,
        canvas,
        onProgress: setProgress,
      });

      if (videoUrl) {
        URL.revokeObjectURL(videoUrl);
      }

      const finalUrl = URL.createObjectURL(blob);
      setVideoUrl(finalUrl);
    } catch (err) {
      console.error("[video] render failed", err);
      setError(
        err instanceof Error ? err.message : "Unable to render video preview.",
      );
    } finally {
      setIsRendering(false);
    }
  }, [isSupported, storyboard, videoUrl]);

  return (
    <section className="flex w-full flex-col gap-6 rounded-3xl border border-indigo-500/20 bg-white/85 p-6 shadow-xl shadow-indigo-500/10 backdrop-blur dark:border-indigo-400/25 dark:bg-zinc-950/70">
      <header className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
        <div>
          <h2 className="text-2xl font-semibold text-zinc-900 dark:text-zinc-50">
            Instant video render
          </h2>
          <p className="text-sm text-zinc-600 dark:text-zinc-300">
            Generates a motion preview directly in your browser. Export as
            WebM and bring into any editor for finishing touches.
          </p>
        </div>
        <div className="flex items-center gap-4 text-xs uppercase tracking-[0.25em] text-zinc-500 dark:text-zinc-400">
          <span>{storyboard.metadata.aspectRatio}</span>
          <span>{totalDuration}s</span>
          <span>{storyboard.metadata.visualStyle}</span>
        </div>
      </header>

      <div className="flex flex-col gap-4 rounded-3xl border border-zinc-900/10 bg-black/90 p-6 shadow-inner shadow-black/40 dark:border-zinc-200/10">
        <div className="relative flex aspect-video w-full items-center justify-center overflow-hidden rounded-2xl border border-white/10 bg-zinc-900">
          {videoUrl ? (
            <video
              src={videoUrl}
              controls
              className="h-full w-full"
              poster="/window.svg"
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center gap-3 text-sm text-white/60">
              <span className="text-lg font-semibold text-white/80">
                Render your first preview
              </span>
              <span>Click “Render video” to generate a motion prototype.</span>
            </div>
          )}
          <canvas
            ref={canvasRef}
            aria-hidden
            className="pointer-events-none absolute inset-0 h-0 w-0 opacity-0"
          />
        </div>

        <div className="flex flex-col gap-3">
          <button
            type="button"
            onClick={renderVideo}
            disabled={isRendering || !isSupported}
            className="group inline-flex w-fit items-center gap-2 rounded-full bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-purple-500/40 transition hover:-translate-y-0.5 hover:shadow-xl hover:shadow-indigo-500/40 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isRendering ? (
              <span className="flex items-center gap-2">
                <span className="h-2 w-2 animate-ping rounded-full bg-white" />
                Rendering frames…
              </span>
            ) : (
              <>
                Render video
                <span className="transition group-hover:translate-x-1">→</span>
              </>
            )}
          </button>

          {!isSupported && (
            <p className="text-xs text-amber-500">
              Rendering requires a browser with MediaRecorder support (Chrome,
              Edge, or Firefox recommended).
            </p>
          )}

          {isRendering && (
            <div className="flex flex-col gap-1">
              <div className="h-2 w-full overflow-hidden rounded-full bg-white/10">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 transition-all"
                  style={{ width: `${Math.max(progress * 100, 8)}%` }}
                />
              </div>
              <span className="text-xs text-white/60">
                Generating motion blocks ({Math.round(progress * 100)}%)
              </span>
            </div>
          )}

          {videoUrl && !isRendering && (
            <div className="flex flex-wrap items-center gap-3 text-xs text-white/70">
              <a
                href={videoUrl}
                download={`promptflow-${storyboard.metadata.requestId}.webm`}
                className="rounded-full border border-white/30 px-4 py-2 font-semibold uppercase tracking-[0.2em] text-white transition hover:border-white"
              >
                Download WebM
              </a>
              <span>
                Tip: Import into Premiere, Resolve, or CapCut to layer audio and
                real footage.
              </span>
            </div>
          )}

          {error && (
            <p className="text-xs text-rose-500">
              {error}
            </p>
          )}
        </div>
      </div>
    </section>
  );
}

interface RenderOptions {
  storyboard: Storyboard;
  canvas: HTMLCanvasElement;
  onProgress: (progress: number) => void;
}

async function renderStoryboardToVideo({
  storyboard,
  canvas,
  onProgress,
}: RenderOptions): Promise<Blob> {
  const { width, height } = getDimensionsForAspect(
    storyboard.metadata.aspectRatio,
  );
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");
  if (!context) {
    throw new Error("Unable to initialise drawing context.");
  }

  const mimeType = MIME_TYPES.find((type) => {
    try {
      return MediaRecorder.isTypeSupported(type);
    } catch {
      return false;
    }
  });

  if (!mimeType) {
    throw new Error("This browser cannot encode WebM/VPx video.");
  }

  const stream = canvas.captureStream(FPS);
  const recorder = new MediaRecorder(stream, { mimeType });
  const chunks: BlobPart[] = [];
  recorder.ondataavailable = (event) => {
    if (event.data && event.data.size > 0) {
      chunks.push(event.data);
    }
  };

  const recordingCompleted = new Promise<Blob>((resolve, reject) => {
    recorder.onstop = () => {
      resolve(new Blob(chunks, { type: mimeType }));
    };
    recorder.onerror = (event) => {
      reject(
        event instanceof ErrorEvent
          ? event.error
          : new Error("Recorder encountered an unexpected error."),
      );
    };
  });

  const totalDuration = storyboard.scenes.reduce(
    (acc, scene) => acc + scene.duration,
    0,
  );

  const timelineMarkers = storyboard.scenes.map((scene, index) => {
    const atSeconds = storyboard.scenes
      .slice(0, index)
      .reduce((sum, s) => sum + s.duration, 0);
    return {
      atSeconds,
      normalized: totalDuration === 0 ? 0 : atSeconds / totalDuration,
      color: scene.palette[1],
    };
  });

  recorder.start();

  const start = performance.now();
  let running = true;
  let currentSceneIndex = 0;
  let sceneStartSeconds = 0;

  const animate = (timestamp: number, baseTime: number) => {
    if (!running) return;

    const elapsedSeconds = (timestamp - baseTime) / 1000;

    if (elapsedSeconds >= totalDuration) {
      running = false;
      onProgress(1);
      setTimeout(() => recorder.stop(), 150);
      return;
    }

    while (
      currentSceneIndex < storyboard.scenes.length - 1 &&
      elapsedSeconds >=
        sceneStartSeconds + storyboard.scenes[currentSceneIndex].duration
    ) {
      sceneStartSeconds += storyboard.scenes[currentSceneIndex].duration;
      currentSceneIndex += 1;
    }

    const scene = storyboard.scenes[currentSceneIndex];
    const sceneProgress = clamp(
      (elapsedSeconds - sceneStartSeconds) / scene.duration,
      0,
      1,
    );

    drawSceneFrame({
      ctx: context,
      width,
      height,
      scene,
      progress: sceneProgress,
      globalProgress: elapsedSeconds / totalDuration,
      elapsedSeconds,
      timelineMarkers,
      totalDuration,
    });

    onProgress(elapsedSeconds / totalDuration);
    requestAnimationFrame((nextTimestamp) =>
      animate(nextTimestamp, baseTime),
    );
  };

  requestAnimationFrame((initialTimestamp) => {
    animate(initialTimestamp, start);
  });

  return recordingCompleted;
}

function getDimensionsForAspect(aspect: Storyboard["metadata"]["aspectRatio"]) {
  switch (aspect) {
    case "9:16":
      return { width: 720, height: 1280 };
    case "1:1":
      return { width: 1080, height: 1080 };
    case "16:9":
    default:
      return { width: 1280, height: 720 };
  }
}

interface DrawSceneFrameOptions {
  ctx: CanvasRenderingContext2D;
  width: number;
  height: number;
  scene: Storyboard["scenes"][number];
  progress: number;
  globalProgress: number;
  elapsedSeconds: number;
  timelineMarkers: Array<{ atSeconds: number; normalized: number; color: string }>;
  totalDuration: number;
}

function drawSceneFrame({
  ctx,
  width,
  height,
  scene,
  progress,
  globalProgress,
  elapsedSeconds,
  timelineMarkers,
  totalDuration,
}: DrawSceneFrameOptions) {
  const gradient = ctx.createLinearGradient(0, 0, width, height);
  gradient.addColorStop(0, scene.palette[0]);
  gradient.addColorStop(1, scene.palette[1]);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, height);

  ctx.save();
  ctx.globalAlpha = 0.25;
  for (let i = 0; i < 6; i += 1) {
    const t = (elapsedSeconds * 0.2 + i * 0.17) % 1;
    const size = easeInOutCubic((t + progress) % 1) * Math.max(width, height);
    ctx.fillStyle = `rgba(255,255,255,${0.05 + (i % 3) * 0.03})`;
    ctx.beginPath();
    ctx.ellipse(
      width / 2 + Math.sin(elapsedSeconds * 0.4 + i) * width * 0.25,
      height / 2 + Math.cos(elapsedSeconds * 0.3 + i) * height * 0.2,
      size * 0.35,
      size * 0.2,
      (elapsedSeconds * 0.5 + i) % (Math.PI * 2),
      0,
      Math.PI * 2,
    );
    ctx.fill();
  }
  ctx.restore();

  ctx.save();
  ctx.globalAlpha = 0.35;
  ctx.strokeStyle = "rgba(255,255,255,0.45)";
  ctx.lineWidth = 2;
  const gridSpacing = Math.max(width, height) / 12;
  for (let x = -gridSpacing * 2; x < width + gridSpacing * 2; x += gridSpacing) {
    ctx.beginPath();
    ctx.moveTo(x + (progress - 0.5) * gridSpacing * 2, 0);
    ctx.lineTo(
      x - (progress - 0.5) * gridSpacing * 2,
      height,
    );
    ctx.stroke();
  }
  ctx.restore();

  const padding = width * 0.08;
  ctx.fillStyle = "rgba(0,0,0,0.35)";
  ctx.fillRect(padding - 20, padding - 20, width - padding * 2 + 40, height * 0.5);

  ctx.fillStyle = "#ffffff";
  ctx.font = `600 ${Math.round(height * 0.075)}px "Geist", "Inter", sans-serif`;
  ctx.textBaseline = "top";

  const headlineY = padding;
  renderWrappedText(ctx, scene.headline, padding, headlineY, width - padding * 2, {
    lineHeight: height * 0.09,
  });

  ctx.font = `400 ${Math.round(height * 0.045)}px "Geist", "Inter", sans-serif`;
  ctx.fillStyle = "rgba(255,255,255,0.92)";
  renderWrappedText(
    ctx,
    scene.narration,
    padding,
    height * 0.32,
    width - padding * 2,
    { lineHeight: height * 0.055 },
  );

  const infoY = height - padding * 1.1;
  ctx.fillStyle = "rgba(255,255,255,0.85)";
  ctx.font = `500 ${Math.round(height * 0.035)}px "Geist Mono", "JetBrains Mono", monospace`;
  ctx.fillText(`${scene.lens} · ${scene.cameraMotion}`, padding, infoY);
  ctx.fillText(`${scene.duration}s`, width - padding - 80, infoY);

  drawTimeline(ctx, width, height, globalProgress, timelineMarkers, totalDuration);
}

function renderWrappedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  options: { lineHeight: number },
) {
  const words = text.split(/\s+/);
  let line = "";
  let lineNumber = 0;

  for (const word of words) {
    const testLine = line ? `${line} ${word}` : word;
    const metrics = ctx.measureText(testLine);
    if (metrics.width > maxWidth && line) {
      ctx.fillText(line, x, y + lineNumber * options.lineHeight);
      line = word;
      lineNumber += 1;
    } else {
      line = testLine;
    }
  }
  if (line) {
    ctx.fillText(line, x, y + lineNumber * options.lineHeight);
  }
}

function drawTimeline(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  progress: number,
  markers: Array<{ atSeconds: number; normalized: number; color: string }>,
  totalDuration: number,
) {
  const timelineHeight = Math.max(6, height * 0.01);
  const padding = width * 0.08;
  const y = height - padding * 0.3;

  ctx.fillStyle = "rgba(255,255,255,0.2)";
  ctx.fillRect(padding, y, width - padding * 2, timelineHeight);

  ctx.fillStyle = "rgba(255,255,255,0.7)";
  ctx.fillRect(padding, y, (width - padding * 2) * clamp(progress, 0, 1), timelineHeight);

  markers.forEach((marker) => {
    ctx.fillStyle = marker.color;
    const ratio =
      totalDuration === 0 ? 0 : clamp(marker.atSeconds / totalDuration, 0, 1);
    const markerX = padding + (width - padding * 2) * ratio;
    ctx.fillRect(markerX, y - timelineHeight * 0.8, 3, timelineHeight * 2.6);
  });
}

function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max);
}

function easeInOutCubic(t: number) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}
