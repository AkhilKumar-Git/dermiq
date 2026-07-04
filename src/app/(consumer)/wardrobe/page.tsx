"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import {
  Shirt,
  Sparkles,
  RefreshCw,
  ChevronRight,
  Palette,
  AlertCircle,
  CheckCircle,
  Upload,
  Camera,
  X,
  FlipHorizontal,
  Circle,
  ScanFace,
} from "lucide-react";
import Image from "next/image";
import { AppHeader } from "@/components/app/AppHeader";
import { getSkinProfile, saveWardrobeSession } from "@/lib/db";
import type { WardrobeResult, PaletteColor } from "@/app/api/wardrobe/route";

const OCCASIONS = ["Casual", "Work", "Date Night", "Formal", "Weekend", "Travel"];
const STYLE_VIBES = ["Minimalist", "Colorful", "Classic", "Edgy", "Bohemian", "Sporty", "Elegant", "Streetwear"];

// ─── Sub-components ───────────────────────────────────────────────────────────

function ColorSwatch({ color }: { color: PaletteColor }) {
  return (
    <div className="flex flex-col items-center gap-2">
      <div
        className="h-14 w-14 rounded-xl shadow-sm ring-1 ring-black/5 transition-transform hover:scale-110"
        style={{ backgroundColor: color.hex }}
        title={color.hex}
      />
      <p className="text-center text-xs font-medium text-slate">{color.name}</p>
      <span className={`rounded-full px-2 py-0.5 text-[10px] font-medium ${
        color.role === "primary" ? "bg-teal/10 text-teal"
        : color.role === "accent" ? "bg-lavender text-teal"
        : "bg-slate-100 text-slate-muted"
      }`}>
        {color.role}
      </span>
    </div>
  );
}

function OutfitCard({ outfit, index }: { outfit: WardrobeResult["outfits"][0]; index: number }) {
  return (
    <div className="overflow-hidden rounded-xl border border-slate-100 bg-white">
      {/* AI-generated outfit image */}
      {outfit.imageUrl && (
        <div className="relative h-52 w-full bg-slate-50">
          <Image
            src={outfit.imageUrl}
            alt={outfit.title}
            fill
            className="object-cover"
            unoptimized // base64 data URLs bypass Next.js optimisation
          />
          <div className="absolute bottom-2 right-2 flex items-center gap-1 rounded-full bg-black/50 px-2 py-0.5 text-[10px] font-medium text-white backdrop-blur-sm">
            <Sparkles className="h-2.5 w-2.5" />
            AI Visual
          </div>
        </div>
      )}

      <div className="p-5">
        <div className="mb-3 flex items-center gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-teal/10 font-mono text-sm font-bold text-teal">
            {index + 1}
          </div>
          <h3 className="font-semibold text-slate">{outfit.title}</h3>
        </div>
        <p className="mb-3 text-sm leading-relaxed text-slate-muted">{outfit.description}</p>
        <ul className="space-y-1.5">
          {outfit.items.map((item) => (
            <li key={item} className="flex items-center gap-2 text-sm text-slate-muted">
              <ChevronRight className="h-3.5 w-3.5 shrink-0 text-teal" />
              {item}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

// ─── Photo capture widget ─────────────────────────────────────────────────────

type CaptureMode = "upload" | "camera";

interface PhotoCaptureProps {
  imageData: string | null;
  onCapture: (data: string) => void;
  onClear: () => void;
}

function PhotoCapture({ imageData, onCapture, onClear }: PhotoCaptureProps) {
  const [mode, setMode] = useState<CaptureMode>("upload");
  const [cameraReady, setCameraReady] = useState(false);
  const [facingMode, setFacingMode] = useState<"user" | "environment">("user");
  const [captured, setCaptured] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const stopCamera = useCallback(() => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    setCameraReady(false);
  }, []);

  const startCamera = useCallback(async (facing: "user" | "environment" = "user") => {
    setCameraError(null);
    stopCamera();
    setCaptured(false);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: facing, width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) videoRef.current.srcObject = stream;
      setCameraReady(true);
    } catch (err) {
      setCameraError(
        err instanceof Error && err.message.includes("Permission")
          ? "Camera permission denied."
          : `Camera unavailable: ${err instanceof Error ? err.message : "Unknown"}`
      );
    }
  }, [stopCamera]);

  const capturePhoto = useCallback(() => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas) return;
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    if (facingMode === "user") { ctx.translate(canvas.width, 0); ctx.scale(-1, 1); }
    ctx.drawImage(video, 0, 0);
    const url = canvas.toDataURL("image/jpeg", 0.92);
    onCapture(url);
    setCaptured(true);
    stopCamera();
  }, [facingMode, onCapture, stopCamera]);

  useEffect(() => () => stopCamera(), [stopCamera]);

  const switchMode = (m: CaptureMode) => {
    if (m === mode) return;
    stopCamera();
    setCaptured(false);
    setCameraError(null);
    setMode(m);
    if (m === "camera") setTimeout(() => void startCamera("user"), 100);
  };

  const handleFile = (file: File) => {
    if (!file.type.startsWith("image/")) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      const url = e.target?.result as string;
      onCapture(url);
    };
    reader.readAsDataURL(file);
  };

  const handleClear = () => {
    onClear();
    setCaptured(false);
    stopCamera();
    if (fileRef.current) fileRef.current.value = "";
  };

  // If we already have a captured image, show thumbnail
  if (imageData) {
    return (
      <div className="relative overflow-hidden rounded-xl border border-teal/20 bg-teal/5">
        <div className="flex items-center gap-3 p-3">
          <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-lg">
            <Image src={imageData} alt="Your face" fill className="object-cover" />
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-1.5 text-sm font-medium text-teal">
              <ScanFace className="h-4 w-4" />
              Face photo ready
            </div>
            <p className="text-xs text-slate-muted">AI will analyse your skin tone from this photo</p>
          </div>
          <button type="button" onClick={handleClear}
            className="rounded-full p-1.5 text-slate-muted hover:bg-red-50 hover:text-red-500">
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {/* Mode tabs */}
      <div className="flex rounded-xl border border-slate-100 bg-white p-1">
        {(["upload", "camera"] as CaptureMode[]).map((m) => (
          <button key={m} type="button" onClick={() => switchMode(m)}
            className={`flex flex-1 items-center justify-center gap-2 rounded-lg py-2 text-sm font-medium transition-all ${
              mode === m ? "bg-teal text-white shadow-sm" : "text-slate-muted hover:text-slate"
            }`}>
            {m === "upload" ? <><Upload className="h-4 w-4" />Upload</> : <><Camera className="h-4 w-4" />Camera</>}
          </button>
        ))}
      </div>

      {/* Upload */}
      {mode === "upload" && (
        <>
          <div
            className={`flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed py-7 transition-all ${
              isDragging ? "border-teal bg-teal/5" : "border-slate-200 bg-white hover:border-teal/40 hover:bg-teal/5"
            }`}
            onClick={() => fileRef.current?.click()}
            onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={(e) => { e.preventDefault(); setIsDragging(false); const f = e.dataTransfer.files[0]; if (f) handleFile(f); }}
          >
            <Upload className="mb-2 h-6 w-6 text-teal" />
            <p className="text-sm font-medium text-slate">
              Drop selfie here or <span className="text-teal underline">browse</span>
            </p>
            <p className="mt-0.5 text-xs text-slate-muted">JPG, PNG, or WebP</p>
          </div>
          <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" className="hidden"
            onChange={(e) => { const f = e.target.files?.[0]; if (f) handleFile(f); }} />
        </>
      )}

      {/* Camera */}
      {mode === "camera" && (
        <div className="space-y-2">
          <div className="relative overflow-hidden rounded-xl bg-black">
            {!captured && (
              <video ref={videoRef} autoPlay playsInline muted
                className={`h-52 w-full object-cover ${facingMode === "user" ? "scale-x-[-1]" : ""}`}
                onCanPlay={() => setCameraReady(true)} />
            )}
            <canvas ref={canvasRef} className="hidden" />
            {!captured && cameraReady && (
              <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                <div className="h-40 w-32 rounded-full border-2 border-dashed border-white/60 shadow-[0_0_0_9999px_rgba(0,0,0,0.35)]" />
              </div>
            )}
            {!captured && !cameraReady && !cameraError && (
              <div className="absolute inset-0 flex h-52 items-center justify-center bg-black/70">
                <div className="h-6 w-6 animate-spin rounded-full border-2 border-white/20 border-t-white" />
              </div>
            )}
            {!captured && cameraReady && (
              <div className="absolute right-2 top-2 flex gap-1.5">
                <button type="button"
                  onClick={() => { const n = facingMode === "user" ? "environment" as const : "user" as const; setFacingMode(n); void startCamera(n); }}
                  className="rounded-full bg-black/50 p-1.5 text-white backdrop-blur-sm hover:bg-black/70">
                  <FlipHorizontal className="h-3.5 w-3.5" />
                </button>
                <button type="button" onClick={stopCamera}
                  className="rounded-full bg-black/50 p-1.5 text-white backdrop-blur-sm hover:bg-black/70">
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            )}
          </div>
          {cameraError && (
            <div className="flex items-center gap-2 rounded-lg border border-red-100 bg-red-50 p-2.5 text-xs text-red-600">
              <AlertCircle className="h-3.5 w-3.5 shrink-0" />{cameraError}
            </div>
          )}
          {!captured && !cameraError && (
            <button type="button" disabled={!cameraReady} onClick={capturePhoto}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-slate py-2.5 text-sm font-semibold text-white disabled:opacity-40">
              <Circle className="h-4 w-4 fill-white" /> Capture
            </button>
          )}
          {cameraError && (
            <button type="button" onClick={() => void startCamera(facingMode)}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white py-2.5 text-sm font-semibold text-slate">
              <Camera className="h-4 w-4" /> Try Again
            </button>
          )}
        </div>
      )}
    </div>
  );
}

// ─── Main page ─────────────────────────────────────────────────────────────────

type PageState = "input" | "loading" | "results";

export default function WardrobePage() {
  const [pageState, setPageState] = useState<PageState>("input");
  const [selectedOccasion, setSelectedOccasion] = useState("");
  const [selectedVibes, setSelectedVibes] = useState<string[]>([]);
  const [undertone, setUndertone] = useState("");
  const [skinType, setSkinType] = useState("");
  const [faceImage, setFaceImage] = useState<string | null>(null);
  const [result, setResult] = useState<WardrobeResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      const profile = await getSkinProfile();
      if (profile.undertone) setUndertone(profile.undertone);
      if (profile.skinType) setSkinType(profile.skinType);
    };
    void load();
  }, []);

  const toggleVibe = (vibe: string) =>
    setSelectedVibes((prev) =>
      prev.includes(vibe) ? prev.filter((v) => v !== vibe) : prev.length < 3 ? [...prev, vibe] : prev
    );

  const getRecommendations = async () => {
    if (!selectedOccasion) return;
    setPageState("loading");
    setError(null);
    try {
      const res = await fetch("/api/wardrobe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          occasion: selectedOccasion,
          styleVibes: selectedVibes,
          undertone,
          skinType,
          image: faceImage ?? undefined,
        }),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({})) as { error?: string };
        throw new Error(body.error ?? `Request failed (${res.status})`);
      }
      const data = await res.json() as WardrobeResult;
      setResult(data);
      setPageState("results");
      void saveWardrobeSession(data, selectedOccasion, selectedVibes);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Request failed");
      setPageState("input");
    }
  };

  const reset = () => {
    setPageState("input");
    setSelectedOccasion("");
    setSelectedVibes([]);
    setFaceImage(null);
    setResult(null);
    setError(null);
  };

  return (
    <>
      <AppHeader title="Wardrobe" subtitle="AI-powered style and color recommendations" />
      <div className="p-4 sm:p-8">

        {/* ── Input ── */}
        {pageState === "input" && (
          <div className="mx-auto max-w-xl space-y-7">

            {/* Face photo */}
            <div>
              <div className="mb-3 flex items-center justify-between">
                <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-muted">
                  Your Face Photo
                </h2>
                <span className="rounded-full bg-teal/10 px-2.5 py-0.5 text-[10px] font-medium text-teal">
                  Recommended
                </span>
              </div>
              <p className="mb-3 text-xs text-slate-muted">
                Upload or take a selfie so AI can detect your exact skin tone and undertone for a truly personalised palette.
              </p>
              <PhotoCapture
                imageData={faceImage}
                onCapture={setFaceImage}
                onClear={() => setFaceImage(null)}
              />
            </div>

            {/* Occasion */}
            <div>
              <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-muted">
                What&apos;s the occasion?
              </h2>
              <div className="flex flex-wrap gap-2">
                {OCCASIONS.map((occ) => (
                  <button key={occ} type="button" onClick={() => setSelectedOccasion(occ)}
                    className={`rounded-full px-4 py-2 text-sm font-medium transition-all ${
                      selectedOccasion === occ
                        ? "bg-teal text-white shadow-sm"
                        : "border border-slate-200 bg-white text-slate-muted hover:border-teal/30 hover:text-slate"
                    }`}>
                    {occ}
                  </button>
                ))}
              </div>
            </div>

            {/* Style vibes */}
            <div>
              <h2 className="mb-1 text-sm font-semibold uppercase tracking-wide text-slate-muted">
                Your style vibe
              </h2>
              <p className="mb-3 text-xs text-slate-muted">Pick up to 3</p>
              <div className="flex flex-wrap gap-2">
                {STYLE_VIBES.map((vibe) => (
                  <button key={vibe} type="button" onClick={() => toggleVibe(vibe)}
                    disabled={!selectedVibes.includes(vibe) && selectedVibes.length >= 3}
                    className={`rounded-full px-4 py-2 text-sm font-medium transition-all ${
                      selectedVibes.includes(vibe)
                        ? "bg-teal text-white shadow-sm"
                        : "border border-slate-200 bg-white text-slate-muted hover:border-teal/30 hover:text-slate disabled:cursor-not-allowed disabled:opacity-40"
                    }`}>
                    {vibe}
                  </button>
                ))}
              </div>
            </div>

            {/* Skin details (shown only when no face photo) */}
            {!faceImage && (
              <div className="rounded-xl border border-slate-100 bg-white p-5">
                <h2 className="mb-1 text-sm font-semibold uppercase tracking-wide text-slate-muted">
                  Skin details
                </h2>
                <p className="mb-4 text-xs text-slate-muted">
                  Used as a fallback when no face photo is provided.
                </p>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-slate-muted">Undertone</label>
                    <select value={undertone} onChange={(e) => setUndertone(e.target.value)}
                      className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate outline-none focus:border-teal focus:ring-1 focus:ring-teal/20">
                      <option value="">Not sure</option>
                      <option>Warm</option><option>Cool</option><option>Neutral</option>
                    </select>
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-slate-muted">Skin Type</label>
                    <select value={skinType} onChange={(e) => setSkinType(e.target.value)}
                      className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate outline-none focus:border-teal focus:ring-1 focus:ring-teal/20">
                      <option value="">Not sure</option>
                      <option>Oily</option><option>Dry</option>
                      <option>Combination</option><option>Normal</option>
                    </select>
                  </div>
                </div>
              </div>
            )}

            {error && (
              <div className="flex items-center gap-2 rounded-lg border border-red-100 bg-red-50 p-3 text-sm text-red-600">
                <AlertCircle className="h-4 w-4 shrink-0" />{error}
              </div>
            )}

            <button type="button" disabled={!selectedOccasion} onClick={() => void getRecommendations()}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-teal px-6 py-3.5 font-semibold text-white shadow-sm transition-all hover:bg-teal-dark disabled:cursor-not-allowed disabled:opacity-40">
              <Shirt className="h-5 w-5" />
              {faceImage ? "Analyse Face & Get Style" : "Get My Style Recommendations"}
            </button>
          </div>
        )}

        {/* ── Loading ── */}
        {pageState === "loading" && (
          <div className="flex min-h-[60vh] flex-col items-center justify-center gap-6">
            <div className="relative flex h-28 w-28 items-center justify-center">
              <div className="absolute inset-0 animate-spin rounded-full border-4 border-teal/20 border-t-teal" />
              <Shirt className="h-10 w-10 text-teal" />
            </div>
            <div className="text-center">
              <p className="text-lg font-semibold text-slate">
                {faceImage ? "Analysing your face & building your look…" : "Building your style profile…"}
              </p>
              <p className="mt-1 text-sm text-slate-muted">
                {faceImage
                  ? "Detecting skin tone · Curating palette · Generating outfit visuals"
                  : "Curating your personal colour palette and outfit visuals"}
              </p>
            </div>
            <div className="flex flex-col items-center gap-1.5">
              {(faceImage
                ? ["Detecting skin tone from photo", "Matching colours to your complexion", "Generating 3 outfit visuals"]
                : ["Matching colours to your undertone", "Building outfit combinations", "Generating outfit visuals"]
              ).map((step) => (
                <p key={step} className="text-xs text-slate-muted opacity-60">{step}</p>
              ))}
            </div>
          </div>
        )}

        {/* ── Results ── */}
        {pageState === "results" && result && (
          <div className="mx-auto max-w-2xl space-y-8">

            {/* Hero banner */}
            <div className="flex items-start gap-4 rounded-2xl border border-teal/20 bg-gradient-to-br from-teal/5 to-lavender/40 p-5">
              {faceImage && (
                <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-full ring-2 ring-teal/30">
                  <Image src={faceImage} alt="Your face" fill className="object-cover" />
                </div>
              )}
              <div>
                <div className="flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-teal" />
                  <p className="font-semibold text-slate">
                    {selectedOccasion} Style · {selectedVibes.length > 0 ? selectedVibes.join(" · ") : "Classic"}
                  </p>
                </div>
                {(result.detectedUndertone || result.detectedSkinTone) ? (
                  <p className="mt-1 text-sm text-slate-muted">
                    Detected from your photo —{" "}
                    {[result.detectedSkinTone, result.detectedUndertone && `${result.detectedUndertone} undertone`]
                      .filter(Boolean).join(", ")}
                  </p>
                ) : (
                  <p className="mt-1 text-sm text-slate-muted">
                    Tailored to your{undertone ? ` ${undertone.toLowerCase()} undertone` : " profile"}
                  </p>
                )}
              </div>
            </div>

            {/* Color palette */}
            <div>
              <div className="mb-4 flex items-center gap-2">
                <Palette className="h-5 w-5 text-teal" />
                <h2 className="font-semibold text-slate">Your Colour Palette</h2>
              </div>
              <div className="rounded-xl border border-slate-100 bg-white p-6">
                <div className="grid grid-cols-3 gap-6 sm:grid-cols-6">
                  {result.colorPalette.map((color) => (
                    <ColorSwatch key={color.name} color={color} />
                  ))}
                </div>
              </div>
            </div>

            {/* Outfit ideas */}
            <div>
              <div className="mb-4 flex items-center gap-2">
                <Shirt className="h-5 w-5 text-teal" />
                <h2 className="font-semibold text-slate">Outfit Ideas</h2>
              </div>
              <div className="space-y-4">
                {result.outfits.map((outfit, i) => (
                  <OutfitCard key={outfit.title} outfit={outfit} index={i} />
                ))}
              </div>
            </div>

            {/* Colors to avoid */}
            {result.avoidColors.length > 0 && (
              <div className="rounded-xl border border-amber-100 bg-amber-50/50 p-5">
                <div className="mb-3 flex items-center gap-2">
                  <AlertCircle className="h-4 w-4 text-amber-500" />
                  <h3 className="font-semibold text-slate">Colours to Avoid</h3>
                </div>
                <div className="flex flex-wrap gap-2">
                  {result.avoidColors.map((color) => (
                    <span key={color} className="rounded-full border border-amber-200 bg-white px-3 py-1 text-sm text-slate-muted">
                      {color}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Styling tips */}
            {result.tips.length > 0 && (
              <div className="rounded-xl border border-slate-100 bg-white p-5">
                <div className="mb-4 flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-teal" />
                  <h3 className="font-semibold text-slate">Styling Tips</h3>
                </div>
                <ul className="space-y-2.5">
                  {result.tips.map((tip) => (
                    <li key={tip} className="flex items-start gap-2.5 text-sm text-slate-muted">
                      <ChevronRight className="mt-0.5 h-4 w-4 shrink-0 text-teal" />
                      {tip}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <button type="button" onClick={reset}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-6 py-3 text-sm font-semibold text-slate transition-colors hover:border-teal/30 hover:bg-teal/5">
              <RefreshCw className="h-4 w-4" />
              Try Another Style
            </button>
          </div>
        )}
      </div>
    </>
  );
}
