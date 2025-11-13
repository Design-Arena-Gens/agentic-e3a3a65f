export type AspectRatio = "16:9" | "9:16" | "1:1";

export type VisualStyle =
  | "cinematic"
  | "explainer"
  | "documentary"
  | "social"
  | "product";

export interface GenerationRequest {
  prompt: string;
  visualStyle: VisualStyle;
  voice: string;
  durationSeconds: number;
  aspectRatio: AspectRatio;
  mood: "inspiring" | "dramatic" | "playful" | "calming";
}

export interface SceneBeat {
  id: string;
  headline: string;
  narration: string;
  visualPrompt: string;
  keywords: string[];
  duration: number;
  palette: [string, string];
  lens: string;
  cameraMotion: string;
  beatPurpose: "hook" | "build" | "payoff" | "cta";
}

export interface Storyboard {
  prompt: string;
  summary: string;
  hook: string;
  closingRemark: string;
  soundtrack: {
    mood: string;
    bpm: number;
    instrumentation: string[];
  };
  metadata: {
    aspectRatio: AspectRatio;
    durationSeconds: number;
    voice: string;
    visualStyle: VisualStyle;
    mood: GenerationRequest["mood"];
    createdAtIso: string;
    requestId: string;
  };
  scenes: SceneBeat[];
  bRollSuggestions: string[];
  overlaySuggestions: string[];
}
