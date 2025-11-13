# PromptFlow Studio

PromptFlow Studio turns natural language ideas into cinematic storyboards and motion previews without leaving the browser.

## ✨ Highlights

- **Scene Intelligence** – converts your prompt into paced beats with narration, lenses, camera moves, and design palettes.
- **Instant Preview** – renders downloadable WebM clips client-side via Canvas + MediaRecorder, no GPU or cloud credits required.
- **Flexible Formats** – output in 16:9, 9:16, or 1:1 with mood-aware soundtrack guidance and overlay suggestions.
- **Integration Ready** – drop in API keys for Runway, Pika, or Luma via the included `/api/generate` handler to escalate production renders.

## 🚀 Quick Start

```bash
npm install
npm run dev
```

Visit http://localhost:3000 and describe the video you need.

## 🧠 Flow Overview

1. **Prompt** – supply a description, choose style, format, voice, and mood.
2. **Storyboard** – backend converts the brief into structured scenes, shot direction, and supporting assets.
3. **Render** – client animates the storyboard on a hidden canvas and records a WebM preview in real time.
4. **Export** – download narration scripts or hook in external render pipelines for full-resolution delivery.

## 🔌 Optional Integrations

Set these environment variables to forward requests to Replicate-hosted text-to-video models alongside the local preview:

- `REPLICATE_API_TOKEN`
- `REPLICATE_MODEL_VERSION` *(optional, defaults to a cinematic preset)*

Extend the `/api/generate` route with your provider of choice to tailor the production pipeline.

## 🛠️ Scripts

- `npm run dev` – start the development server
- `npm run build` – create a production build
- `npm start` – run the production server
- `npm run lint` – execute ESLint

## 📄 License

MIT © PromptFlow Studio contributors
