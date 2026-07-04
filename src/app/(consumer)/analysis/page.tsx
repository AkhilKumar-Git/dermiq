"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import {
  ScanFace,
  Upload,
  Camera,
  X,
  RefreshCw,
  ChevronRight,
  AlertCircle,
  CheckCircle,
  Sparkles,
  Droplets,
  Layers,
  Palette,
  ShieldCheck,
  FlipHorizontal,
  Circle,
} from "lucide-react";
import Image from "next/image";
import { AppHeader } from "@/components/app/AppHeader";
import { saveAnalysis } from "@/lib/db";
import type { AnalysisResult } from "@/app/api/analyze/route";

type PageState = "upload" | "analyzing" | "results";
type InputMode = "upload" | "camera";

const MAX_FILE_SIZE_MB = 10;

// ─── Reusable result UI components ───────────────────────────────────────────

function ScoreRing({ score }: { score: number }) {
  const radius = 54;
  const circumference = 2 * Math.PI * radius;
  const progress = ((100 - score) / 100) * circumference;

  return (
    <div className="relative flex h-36 w-36 items-center justify-center">
      <svg className="-rotate-90" width="144" height="144" viewBox="0 0 144 144">
        <circle cx="72" cy="72" r={radius} fill="none" stroke="#e2e8f0" strokeWidth="10" />
        <circle
          cx="72"
          cy="72"
          r={radius}
          fill="none"
          stroke="#00897B"
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={progress}
          className="transition-all duration-1000"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="font-mono text-4xl font-bold text-teal">{score}</span>
        <span className="text-xs text-slate-muted">/ 100</span>
      </div>
    </div>
  );
}

function MetricBadge({
  icon: Icon,
  label,
  value,
}: {
  icon: React.ElementType;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-center gap-3 rounded-xl border border-slate-100 bg-white p-3">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-teal/10">
        <Icon className="h-4 w-4 text-teal" />
      </div>
      <div>
        <p className="text-[10px] font-medium uppercase tracking-wide text-slate-muted">{label}</p>
        <p className="font-mono text-sm font-semibold text-slate">{value}</p>
      </div>
    </div>
  );
}

function SymmetryBar({ value }: { value: number }) {
  return (
    <div className="rounded-xl border border-slate-100 bg-white p-4">
      <div className="mb-2 flex items-center justify-between">
        <p className="text-sm font-medium text-slate-muted">Facial Symmetry</p>
        <p className="font-mono text-sm font-semibold text-teal">{value}%</p>
      </div>
      <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
        <div
          className="h-full rounded-full bg-gradient-to-r from-teal/60 to-teal transition-all duration-1000"
          style={{ width: `${value}%` }}
        />
      </div>
    </div>
  );
}

function ListCard({
  icon: Icon,
  title,
  items,
  variant = "default",
}: {
  icon: React.ElementType;
  title: string;
  items: string[];
  variant?: "default" | "warning";
}) {
  if (items.length === 0) return null;
  return (
    <div className="rounded-xl border border-slate-100 bg-white p-5">
      <div className="mb-4 flex items-center gap-2">
        <div
          className={`flex h-8 w-8 items-center justify-center rounded-lg ${
            variant === "warning" ? "bg-amber-50" : "bg-teal/10"
          }`}
        >
          <Icon
            className={`h-4 w-4 ${variant === "warning" ? "text-amber-500" : "text-teal"}`}
          />
        </div>
        <h3 className="font-semibold text-slate">{title}</h3>
      </div>
      <ul className="space-y-2.5">
        {items.map((item, i) => (
          <li key={i} className="flex items-start gap-2.5">
            <ChevronRight
              className={`mt-0.5 h-4 w-4 shrink-0 ${
                variant === "warning" ? "text-amber-400" : "text-teal"
              }`}
            />
            <span className="text-sm leading-relaxed text-slate-muted">{item}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

// ─── Main page ────────────────────────────────────────────────────────────────

export default function AnalysisPage() {
  const [pageState, setPageState] = useState<PageState>("upload");
  const [inputMode, setInputMode] = useState<InputMode>("upload");

  // shared image state
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [imageData, setImageData] = useState<string | null>(null);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  // upload state
  const [isDragging, setIsDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  // camera state
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [cameraReady, setCameraReady] = useState(false);
  const [facingMode, setFacingMode] = useState<"user" | "environment">("user");
  const [captured, setCaptured] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);

  // Stop any live camera stream
  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setCameraReady(false);
  }, []);

  // Start camera
  const startCamera = useCallback(
    async (facing: "user" | "environment" = facingMode) => {
      setCameraError(null);
      stopCamera();
      setCaptured(false);
      setPreviewUrl(null);
      setImageData(null);
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: facing, width: { ideal: 1280 }, height: { ideal: 720 } },
          audio: false,
        });
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
        setCameraReady(true);
      } catch (err) {
        const msg = err instanceof Error ? err.message : "Camera access denied";
        setCameraError(
          msg.includes("Permission")
            ? "Camera permission denied. Please allow camera access in your browser settings."
            : `Could not start camera: ${msg}`
        );
      }
    },
    [facingMode, stopCamera]
  );

  // Flip camera
  const flipCamera = useCallback(() => {
    const next = facingMode === "user" ? "environment" : "user";
    setFacingMode(next);
    void startCamera(next);
  }, [facingMode, startCamera]);

  // Capture snapshot from video
  const capturePhoto = useCallback(() => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas) return;

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Mirror the image if using front camera
    if (facingMode === "user") {
      ctx.translate(canvas.width, 0);
      ctx.scale(-1, 1);
    }
    ctx.drawImage(video, 0, 0);

    const dataUrl = canvas.toDataURL("image/jpeg", 0.92);
    setPreviewUrl(dataUrl);
    setImageData(dataUrl);
    setCaptured(true);
    stopCamera();
  }, [facingMode, stopCamera]);

  // Retake — restart stream
  const retake = useCallback(() => {
    setCaptured(false);
    setPreviewUrl(null);
    setImageData(null);
    void startCamera(facingMode);
  }, [facingMode, startCamera]);

  // Switch input mode tabs
  const switchMode = useCallback(
    (mode: InputMode) => {
      if (mode === inputMode) return;
      stopCamera();
      setCaptured(false);
      setPreviewUrl(null);
      setImageData(null);
      setError(null);
      setCameraError(null);
      setInputMode(mode);
      if (mode === "camera") {
        // Small delay so the DOM can mount the video element
        setTimeout(() => void startCamera("user"), 100);
      }
    },
    [inputMode, stopCamera, startCamera]
  );

  // Cleanup on unmount
  useEffect(() => () => stopCamera(), [stopCamera]);

  // ── File upload handlers ──────────────────────────────────────────────────

  const handleFile = useCallback((file: File) => {
    if (!file.type.startsWith("image/")) {
      setError("Please upload an image file (JPG, PNG, or WebP).");
      return;
    }
    if (file.size > MAX_FILE_SIZE_MB * 1024 * 1024) {
      setError(`Image must be smaller than ${MAX_FILE_SIZE_MB}MB.`);
      return;
    }
    setError(null);
    const reader = new FileReader();
    reader.onload = (e) => {
      const dataUrl = e.target?.result as string;
      setPreviewUrl(dataUrl);
      setImageData(dataUrl);
    };
    reader.readAsDataURL(file);
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      setIsDragging(false);
      const file = e.dataTransfer.files[0];
      if (file) handleFile(file);
    },
    [handleFile]
  );

  const clearImage = () => {
    setPreviewUrl(null);
    setImageData(null);
    setError(null);
    if (inputRef.current) inputRef.current.value = "";
  };

  // ── Analysis ──────────────────────────────────────────────────────────────

  const runAnalysis = async () => {
    if (!imageData) return;
    setPageState("analyzing");
    setError(null);
    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ image: imageData }),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({})) as { error?: string };
        throw new Error(body.error ?? `Request failed (${res.status})`);
      }
      const data: AnalysisResult = await res.json() as AnalysisResult;
      setResult(data);
      setPageState("results");
      void saveAnalysis(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Analysis failed");
      setPageState("upload");
    }
  };

  const reset = () => {
    stopCamera();
    setCaptured(false);
    setPageState("upload");
    setInputMode("upload");
    setPreviewUrl(null);
    setImageData(null);
    setResult(null);
    setError(null);
    if (inputRef.current) inputRef.current.value = "";
  };

  // ── Render ────────────────────────────────────────────────────────────────

  return (
    <>
      <AppHeader title="Facial Analysis" subtitle="AI-powered skin & facial assessment" />

      <div className="p-4 sm:p-8">

        {/* ── Upload / Camera ── */}
        {pageState === "upload" && (
          <div className="mx-auto max-w-xl space-y-5">

            {/* Mode tabs */}
            <div className="flex rounded-xl border border-slate-100 bg-white p-1">
              <button
                type="button"
                onClick={() => switchMode("upload")}
                className={`flex flex-1 items-center justify-center gap-2 rounded-lg py-2.5 text-sm font-semibold transition-all ${
                  inputMode === "upload"
                    ? "bg-teal text-white shadow-sm"
                    : "text-slate-muted hover:text-slate"
                }`}
              >
                <Upload className="h-4 w-4" />
                Upload Photo
              </button>
              <button
                type="button"
                onClick={() => switchMode("camera")}
                className={`flex flex-1 items-center justify-center gap-2 rounded-lg py-2.5 text-sm font-semibold transition-all ${
                  inputMode === "camera"
                    ? "bg-teal text-white shadow-sm"
                    : "text-slate-muted hover:text-slate"
                }`}
              >
                <Camera className="h-4 w-4" />
                Take Photo
              </button>
            </div>

            {/* ── Upload panel ── */}
            {inputMode === "upload" && (
              <>
                <div
                  className={`relative flex flex-col items-center justify-center rounded-2xl border-2 border-dashed transition-all ${
                    isDragging
                      ? "border-teal bg-teal/5"
                      : "border-slate-200 bg-white hover:border-teal/40 hover:bg-teal/5"
                  } cursor-pointer p-8`}
                  onClick={() => !previewUrl && inputRef.current?.click()}
                  onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
                  onDragLeave={() => setIsDragging(false)}
                  onDrop={handleDrop}
                >
                  {previewUrl ? (
                    <>
                      <div className="relative h-72 w-full overflow-hidden rounded-xl">
                        <Image src={previewUrl} alt="Uploaded face" fill className="object-cover" />
                      </div>
                      <button
                        type="button"
                        onClick={(e) => { e.stopPropagation(); clearImage(); }}
                        className="absolute right-3 top-3 rounded-full bg-white p-1.5 shadow-md transition-colors hover:bg-red-50 hover:text-red-500"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </>
                  ) : (
                    <>
                      <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-teal/10">
                        <Upload className="h-7 w-7 text-teal" />
                      </div>
                      <p className="text-center font-semibold text-slate">
                        Drop your photo here, or{" "}
                        <span className="text-teal underline underline-offset-2">browse</span>
                      </p>
                      <p className="mt-1 text-center text-sm text-slate-muted">
                        JPG, PNG, or WebP · Max {MAX_FILE_SIZE_MB}MB
                      </p>
                    </>
                  )}
                </div>

                <input
                  ref={inputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="hidden"
                  onChange={(e) => { const f = e.target.files?.[0]; if (f) handleFile(f); }}
                />
              </>
            )}

            {/* ── Camera panel ── */}
            {inputMode === "camera" && (
              <div className="space-y-3">
                <div className="relative overflow-hidden rounded-2xl bg-black">
                  {/* Live video */}
                  {!captured && (
                    <video
                      ref={videoRef}
                      autoPlay
                      playsInline
                      muted
                      className={`h-72 w-full object-cover ${facingMode === "user" ? "scale-x-[-1]" : ""}`}
                      onCanPlay={() => setCameraReady(true)}
                    />
                  )}

                  {/* Captured preview */}
                  {captured && previewUrl && (
                    <div className="relative h-72 w-full">
                      <Image src={previewUrl} alt="Captured photo" fill className="object-cover" />
                    </div>
                  )}

                  {/* Hidden canvas for capture */}
                  <canvas ref={canvasRef} className="hidden" />

                  {/* Face guide oval overlay (visible during live feed) */}
                  {!captured && cameraReady && (
                    <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                      <div className="h-52 w-40 rounded-full border-2 border-dashed border-white/60 shadow-[0_0_0_9999px_rgba(0,0,0,0.35)]" />
                    </div>
                  )}

                  {/* Loading state before camera ready */}
                  {!captured && !cameraReady && !cameraError && (
                    <div className="absolute inset-0 flex items-center justify-center bg-black/60">
                      <div className="flex flex-col items-center gap-3">
                        <div className="h-8 w-8 animate-spin rounded-full border-2 border-white/20 border-t-white" />
                        <p className="text-sm text-white/70">Starting camera…</p>
                      </div>
                    </div>
                  )}

                  {/* Top controls */}
                  {!captured && cameraReady && (
                    <div className="absolute right-3 top-3 flex gap-2">
                      <button
                        type="button"
                        onClick={flipCamera}
                        title="Flip camera"
                        className="rounded-full bg-black/50 p-2 text-white backdrop-blur-sm transition-colors hover:bg-black/70"
                      >
                        <FlipHorizontal className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={stopCamera}
                        title="Close camera"
                        className="rounded-full bg-black/50 p-2 text-white backdrop-blur-sm transition-colors hover:bg-black/70"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  )}

                  {/* Guide label */}
                  {!captured && cameraReady && (
                    <p className="absolute bottom-3 left-0 right-0 text-center text-xs text-white/70">
                      Align your face inside the oval
                    </p>
                  )}

                  {/* Captured badge */}
                  {captured && (
                    <div className="absolute bottom-3 left-3 flex items-center gap-1.5 rounded-full bg-teal px-3 py-1 text-xs font-medium text-white">
                      <CheckCircle className="h-3 w-3" />
                      Photo captured
                    </div>
                  )}
                </div>

                {/* Camera error */}
                {cameraError && (
                  <div className="flex items-start gap-2 rounded-lg border border-red-100 bg-red-50 p-3 text-sm text-red-600">
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                    {cameraError}
                  </div>
                )}

                {/* Camera action buttons */}
                <div className="flex gap-3">
                  {!captured && !cameraError && (
                    <button
                      type="button"
                      disabled={!cameraReady}
                      onClick={capturePhoto}
                      className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-slate py-3 text-sm font-semibold text-white transition-all hover:bg-slate/90 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <Circle className="h-4 w-4 fill-white" />
                      Capture
                    </button>
                  )}
                  {captured && (
                    <button
                      type="button"
                      onClick={retake}
                      className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white py-3 text-sm font-semibold text-slate transition-colors hover:bg-slate-50"
                    >
                      <RefreshCw className="h-4 w-4" />
                      Retake
                    </button>
                  )}
                  {cameraError && (
                    <button
                      type="button"
                      onClick={() => void startCamera(facingMode)}
                      className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white py-3 text-sm font-semibold text-slate transition-colors hover:bg-slate-50"
                    >
                      <Camera className="h-4 w-4" />
                      Try Again
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* Tips (upload mode, no image yet) */}
            {inputMode === "upload" && !previewUrl && (
              <div className="rounded-xl border border-slate-100 bg-white p-4">
                <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-slate-muted">
                  For best results
                </p>
                <ul className="space-y-2">
                  {[
                    "Use a clear, well-lit front-facing photo",
                    "Ensure your full face is visible",
                    "Remove glasses if possible",
                    "Use natural lighting for accurate skin tone",
                  ].map((tip) => (
                    <li key={tip} className="flex items-center gap-2 text-sm text-slate-muted">
                      <CheckCircle className="h-3.5 w-3.5 shrink-0 text-teal" />
                      {tip}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {error && (
              <div className="flex items-center gap-2 rounded-lg border border-red-100 bg-red-50 p-3 text-sm text-red-600">
                <AlertCircle className="h-4 w-4 shrink-0" />
                {error}
              </div>
            )}

            <button
              type="button"
              disabled={!imageData}
              onClick={runAnalysis}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-teal px-6 py-3.5 font-semibold text-white shadow-sm transition-all hover:bg-teal-dark disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ScanFace className="h-5 w-5" />
              Analyze My Photo
            </button>
          </div>
        )}

        {/* ── Analyzing ── */}
        {pageState === "analyzing" && (
          <div className="flex min-h-[60vh] flex-col items-center justify-center gap-6">
            <div className="relative flex h-28 w-28 items-center justify-center">
              <div className="absolute inset-0 animate-spin rounded-full border-4 border-teal/20 border-t-teal" />
              <ScanFace className="h-10 w-10 text-teal" />
            </div>
            <div className="text-center">
              <p className="text-lg font-semibold text-slate">Analyzing your photo…</p>
              <p className="mt-1 text-sm text-slate-muted">
                DermIQ&apos;s AI is examining your skin and facial features
              </p>
            </div>
            <div className="flex flex-col items-center gap-1.5">
              {["Detecting face shape", "Assessing skin tone & texture", "Calculating health score"].map(
                (step) => (
                  <p key={step} className="text-sm text-slate-muted opacity-60">
                    {step}
                  </p>
                )
              )}
            </div>
          </div>
        )}

        {/* ── Results ── */}
        {pageState === "results" && result && (
          <div className="mx-auto max-w-2xl space-y-6">
            {/* Score banner */}
            <div className="flex flex-col items-center gap-4 rounded-2xl border border-teal/20 bg-gradient-to-br from-teal/5 to-lavender/40 p-6 text-center sm:flex-row sm:text-left">
              <ScoreRing score={result.score} />
              <div>
                <p className="text-sm font-medium text-slate-muted">Skin Health Score</p>
                <p className="mt-1 text-2xl font-bold text-slate">
                  {result.score >= 80
                    ? "Excellent"
                    : result.score >= 65
                      ? "Good"
                      : result.score >= 50
                        ? "Fair"
                        : "Needs Attention"}
                </p>
                <p className="mt-1 text-sm text-slate-muted">Based on your photo</p>
              </div>
            </div>

            {/* Metrics */}
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <MetricBadge icon={Layers} label="Skin Type" value={result.skinType} />
              <MetricBadge icon={ScanFace} label="Face Shape" value={result.faceShape} />
              <MetricBadge icon={Palette} label="Undertone" value={result.undertone} />
              <MetricBadge icon={Droplets} label="Hydration" value={result.hydration} />
            </div>

            {/* Texture + symmetry */}
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="flex items-center gap-3 rounded-xl border border-slate-100 bg-white p-4">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-teal/10">
                  <ShieldCheck className="h-4 w-4 text-teal" />
                </div>
                <div>
                  <p className="text-[10px] font-medium uppercase tracking-wide text-slate-muted">Texture</p>
                  <p className="font-mono text-sm font-semibold text-slate">{result.texture}</p>
                </div>
              </div>
              <SymmetryBar value={result.symmetry} />
            </div>

            {/* Photo thumbnail */}
            {previewUrl && (
              <div className="overflow-hidden rounded-xl border border-slate-100">
                <div className="relative h-48 w-full">
                  <Image src={previewUrl} alt="Analyzed photo" fill className="object-cover" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent" />
                  <div className="absolute bottom-3 left-3 flex items-center gap-1.5 rounded-full bg-teal px-3 py-1 text-xs font-medium text-white">
                    <ScanFace className="h-3 w-3" />
                    Analysis Complete
                  </div>
                </div>
              </div>
            )}

            <ListCard icon={Sparkles} title="Observations" items={result.observations} />
            <ListCard icon={CheckCircle} title="Recommendations" items={result.recommendations} />
            <ListCard icon={AlertCircle} title="Areas to Watch" items={result.concerns} variant="warning" />

            <button
              type="button"
              onClick={reset}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-6 py-3 text-sm font-semibold text-slate transition-colors hover:border-teal/30 hover:bg-teal/5"
            >
              <RefreshCw className="h-4 w-4" />
              Analyze Another Photo
            </button>
          </div>
        )}
      </div>
    </>
  );
}
