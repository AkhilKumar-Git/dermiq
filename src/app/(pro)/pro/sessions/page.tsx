"use client";

import { Suspense } from "react";
import { useState, useRef, useCallback, useEffect } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import {
  ScanFace, Upload, Camera, X, RefreshCw, ChevronRight, AlertCircle,
  CheckCircle, Sparkles, Droplets, Layers, Palette, ShieldCheck,
  FlipHorizontal, Circle, ClipboardList, ArrowLeft,
} from "lucide-react";
import Image from "next/image";
import { AppHeader } from "@/components/app/AppHeader";
import { getClients, addProSession, type Client } from "@/lib/db";
import type { AnalysisResult } from "@/app/api/analyze/route";

type SessionType = "Facial Analysis" | "Wardrobe Consult" | "Full Assessment";
type InputMode = "upload" | "camera";
type PageState = "setup" | "capture" | "analyzing" | "results";

function ScoreRing({ score }: { score: number }) {
  const r = 54, c = 2 * Math.PI * r;
  return (
    <div className="relative flex h-36 w-36 items-center justify-center">
      <svg className="-rotate-90" width="144" height="144" viewBox="0 0 144 144">
        <circle cx="72" cy="72" r={r} fill="none" stroke="#e2e8f0" strokeWidth="10" />
        <circle cx="72" cy="72" r={r} fill="none" stroke="#00897B" strokeWidth="10"
          strokeLinecap="round" strokeDasharray={c}
          strokeDashoffset={((100 - score) / 100) * c}
          className="transition-all duration-1000" />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="font-mono text-4xl font-bold text-teal">{score}</span>
        <span className="text-xs text-slate-muted">/ 100</span>
      </div>
    </div>
  );
}

function MetricBadge({ icon: Icon, label, value }: { icon: React.ElementType; label: string; value: string }) {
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

function SessionsInner() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const preselectedId = searchParams.get("clientId") ?? "";

  const [clients, setClients] = useState<Client[]>([]);
  const [selectedClientId, setSelectedClientId] = useState(preselectedId);
  const [sessionType, setSessionType] = useState<SessionType>("Facial Analysis");
  const [notes, setNotes] = useState("");
  const [pageState, setPageState] = useState<PageState>("setup");
  const [inputMode, setInputMode] = useState<InputMode>("upload");
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [imageData, setImageData] = useState<string | null>(null);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [saved, setSaved] = useState(false);

  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [cameraReady, setCameraReady] = useState(false);
  const [facingMode, setFacingMode] = useState<"user" | "environment">("user");
  const [captured, setCaptured] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    void getClients().then(setClients);
  }, []);

  const stopCamera = useCallback(() => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    setCameraReady(false);
  }, []);

  const startCamera = useCallback(async (facing: "user" | "environment" = "user") => {
    setCameraError(null); stopCamera(); setCaptured(false);
    setPreviewUrl(null); setImageData(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: facing, width: { ideal: 1280 }, height: { ideal: 720 } }, audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) videoRef.current.srcObject = stream;
      setCameraReady(true);
    } catch (err) {
      setCameraError(
        err instanceof Error && err.message.includes("Permission")
          ? "Camera permission denied."
          : `Could not start camera: ${err instanceof Error ? err.message : "Unknown"}`
      );
    }
  }, [stopCamera]);

  const capturePhoto = useCallback(() => {
    const video = videoRef.current; const canvas = canvasRef.current;
    if (!video || !canvas) return;
    canvas.width = video.videoWidth; canvas.height = video.videoHeight;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    if (facingMode === "user") { ctx.translate(canvas.width, 0); ctx.scale(-1, 1); }
    ctx.drawImage(video, 0, 0);
    const url = canvas.toDataURL("image/jpeg", 0.92);
    setPreviewUrl(url); setImageData(url); setCaptured(true); stopCamera();
  }, [facingMode, stopCamera]);

  useEffect(() => () => stopCamera(), [stopCamera]);

  const switchInputMode = useCallback((mode: InputMode) => {
    if (mode === inputMode) return;
    stopCamera(); setCaptured(false); setPreviewUrl(null);
    setImageData(null); setCameraError(null); setInputMode(mode);
    if (mode === "camera") setTimeout(() => void startCamera("user"), 100);
  }, [inputMode, stopCamera, startCamera]);

  const handleFile = useCallback((file: File) => {
    if (!file.type.startsWith("image/")) { setError("Please upload an image file."); return; }
    setError(null);
    const reader = new FileReader();
    reader.onload = (e) => { const url = e.target?.result as string; setPreviewUrl(url); setImageData(url); };
    reader.readAsDataURL(file);
  }, []);

  const runAnalysis = async () => {
    if (!imageData) return;
    setPageState("analyzing"); setError(null);
    try {
      const res = await fetch("/api/analyze", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ image: imageData }),
      });
      if (!res.ok) {
        const b = await res.json().catch(() => ({})) as { error?: string };
        throw new Error(b.error ?? `Failed (${res.status})`);
      }
      const data = await res.json() as AnalysisResult;
      setResult(data); setPageState("results");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Analysis failed");
      setPageState("capture");
    }
  };

  const saveSession = async () => {
    if (!selectedClientId || !result) return;
    const client = clients.find((c) => c.id === selectedClientId);
    await addProSession({
      clientId: selectedClientId,
      clientName: client?.name ?? "Unknown",
      date: new Date().toISOString().split("T")[0]!,
      type: sessionType,
      score: sessionType !== "Wardrobe Consult" ? result.score : undefined,
      notes: notes || undefined,
      analysisData: result,
    });
    setSaved(true);
    setTimeout(() => router.push(`/pro/clients/${selectedClientId}`), 1500);
  };

  const resetAll = () => {
    stopCamera(); setCaptured(false);
    setPageState("setup"); setPreviewUrl(null); setImageData(null);
    setResult(null); setError(null); setSaved(false);
    if (inputRef.current) inputRef.current.value = "";
  };

  const selectedClient = clients.find((c) => c.id === selectedClientId);

  return (
    <div className="mx-auto max-w-xl space-y-6">

      {/* Setup */}
      {pageState === "setup" && (
        <>
          <div className="rounded-xl border border-slate-100 bg-white p-5 space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-muted">Client *</label>
              <select value={selectedClientId} onChange={(e) => setSelectedClientId(e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate outline-none focus:border-teal focus:ring-1 focus:ring-teal/20">
                <option value="">Select a client…</option>
                {clients.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-muted">Session Type</label>
              <div className="flex flex-wrap gap-2">
                {(["Facial Analysis", "Wardrobe Consult", "Full Assessment"] as SessionType[]).map((t) => (
                  <button key={t} type="button" onClick={() => setSessionType(t)}
                    className={`rounded-full px-3 py-1.5 text-xs font-medium transition-all ${
                      sessionType === t ? "bg-teal text-white" : "border border-slate-200 text-slate-muted hover:border-teal/30"
                    }`}>{t}</button>
                ))}
              </div>
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-muted">Session Notes</label>
              <textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={2}
                placeholder="Optional notes…"
                className="w-full resize-none rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate outline-none focus:border-teal focus:ring-1 focus:ring-teal/20" />
            </div>
          </div>
          <button type="button" disabled={!selectedClientId} onClick={() => setPageState("capture")}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-teal py-3.5 font-semibold text-white shadow-sm transition-all hover:bg-teal-dark disabled:cursor-not-allowed disabled:opacity-40">
            <ClipboardList className="h-5 w-5" /> Continue to Photo
          </button>
        </>
      )}

      {/* Capture */}
      {pageState === "capture" && (
        <>
          {selectedClient && (
            <div className="flex items-center gap-3 rounded-xl border border-teal/20 bg-teal/5 p-4">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-teal/10 font-mono text-sm font-bold text-teal">
                {selectedClient.name.split(" ").map((n) => n[0]).join("").slice(0, 2)}
              </div>
              <div>
                <p className="font-medium text-slate text-sm">{selectedClient.name}</p>
                <p className="text-xs text-slate-muted">{sessionType}</p>
              </div>
            </div>
          )}

          <div className="flex rounded-xl border border-slate-100 bg-white p-1">
            {(["upload", "camera"] as InputMode[]).map((m) => (
              <button key={m} type="button" onClick={() => switchInputMode(m)}
                className={`flex flex-1 items-center justify-center gap-2 rounded-lg py-2.5 text-sm font-semibold transition-all ${
                  inputMode === m ? "bg-teal text-white shadow-sm" : "text-slate-muted hover:text-slate"
                }`}>
                {m === "upload" ? <><Upload className="h-4 w-4" />Upload</> : <><Camera className="h-4 w-4" />Camera</>}
              </button>
            ))}
          </div>

          {inputMode === "upload" && (
            <>
              <div
                className={`relative flex flex-col items-center justify-center rounded-2xl border-2 border-dashed transition-all cursor-pointer p-8 ${
                  isDragging ? "border-teal bg-teal/5" : "border-slate-200 bg-white hover:border-teal/40"}`}
                onClick={() => !previewUrl && inputRef.current?.click()}
                onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={(e) => { e.preventDefault(); setIsDragging(false); const f = e.dataTransfer.files[0]; if (f) handleFile(f); }}>
                {previewUrl ? (
                  <>
                    <div className="relative h-60 w-full overflow-hidden rounded-xl">
                      <Image src={previewUrl} alt="Client photo" fill className="object-cover" />
                    </div>
                    <button type="button" onClick={(e) => { e.stopPropagation(); setPreviewUrl(null); setImageData(null); }}
                      className="absolute right-3 top-3 rounded-full bg-white p-1.5 shadow-md hover:bg-red-50 hover:text-red-500">
                      <X className="h-4 w-4" />
                    </button>
                  </>
                ) : (
                  <>
                    <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-teal/10">
                      <Upload className="h-6 w-6 text-teal" />
                    </div>
                    <p className="text-sm font-medium text-slate">Drop photo or <span className="text-teal underline">browse</span></p>
                  </>
                )}
              </div>
              <input ref={inputRef} type="file" accept="image/jpeg,image/png,image/webp" className="hidden"
                onChange={(e) => { const f = e.target.files?.[0]; if (f) handleFile(f); }} />
            </>
          )}

          {inputMode === "camera" && (
            <div className="space-y-3">
              <div className="relative overflow-hidden rounded-2xl bg-black">
                {!captured && (
                  <video ref={videoRef} autoPlay playsInline muted
                    className={`h-64 w-full object-cover ${facingMode === "user" ? "scale-x-[-1]" : ""}`}
                    onCanPlay={() => setCameraReady(true)} />
                )}
                {captured && previewUrl && (
                  <div className="relative h-64 w-full">
                    <Image src={previewUrl} alt="Captured" fill className="object-cover" />
                  </div>
                )}
                <canvas ref={canvasRef} className="hidden" />
                {!captured && cameraReady && (
                  <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                    <div className="h-48 w-36 rounded-full border-2 border-dashed border-white/60 shadow-[0_0_0_9999px_rgba(0,0,0,0.35)]" />
                  </div>
                )}
                {!captured && !cameraReady && !cameraError && (
                  <div className="absolute inset-0 flex items-center justify-center bg-black/60">
                    <div className="h-7 w-7 animate-spin rounded-full border-2 border-white/20 border-t-white" />
                  </div>
                )}
                {!captured && cameraReady && (
                  <div className="absolute right-3 top-3 flex gap-2">
                    <button type="button" onClick={() => { const n = facingMode === "user" ? "environment" as const : "user" as const; setFacingMode(n); void startCamera(n); }}
                      className="rounded-full bg-black/50 p-2 text-white backdrop-blur-sm hover:bg-black/70">
                      <FlipHorizontal className="h-4 w-4" />
                    </button>
                    <button type="button" onClick={stopCamera}
                      className="rounded-full bg-black/50 p-2 text-white backdrop-blur-sm hover:bg-black/70">
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                )}
                {captured && (
                  <div className="absolute bottom-3 left-3 flex items-center gap-1.5 rounded-full bg-teal px-3 py-1 text-xs font-medium text-white">
                    <CheckCircle className="h-3 w-3" /> Captured
                  </div>
                )}
              </div>
              {cameraError && (
                <div className="flex items-start gap-2 rounded-lg border border-red-100 bg-red-50 p-3 text-sm text-red-600">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />{cameraError}
                </div>
              )}
              <div className="flex gap-3">
                {!captured && !cameraError && (
                  <button type="button" disabled={!cameraReady} onClick={capturePhoto}
                    className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-slate py-3 text-sm font-semibold text-white disabled:opacity-40">
                    <Circle className="h-4 w-4 fill-white" /> Capture
                  </button>
                )}
                {captured && (
                  <button type="button" onClick={() => { setCaptured(false); setPreviewUrl(null); setImageData(null); void startCamera(facingMode); }}
                    className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white py-3 text-sm font-semibold text-slate">
                    <RefreshCw className="h-4 w-4" /> Retake
                  </button>
                )}
                {cameraError && (
                  <button type="button" onClick={() => void startCamera(facingMode)}
                    className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white py-3 text-sm font-semibold text-slate">
                    <Camera className="h-4 w-4" /> Try Again
                  </button>
                )}
              </div>
            </div>
          )}

          {error && (
            <div className="flex items-center gap-2 rounded-lg border border-red-100 bg-red-50 p-3 text-sm text-red-600">
              <AlertCircle className="h-4 w-4 shrink-0" />{error}
            </div>
          )}

          <div className="flex gap-3">
            <button type="button" onClick={resetAll}
              className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate hover:bg-slate-50">
              <ArrowLeft className="h-4 w-4" /> Back
            </button>
            <button type="button" disabled={!imageData} onClick={() => void runAnalysis()}
              className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-teal py-3 text-sm font-semibold text-white shadow-sm hover:bg-teal-dark disabled:cursor-not-allowed disabled:opacity-40">
              <ScanFace className="h-4 w-4" /> Analyze
            </button>
          </div>
        </>
      )}

      {/* Analyzing */}
      {pageState === "analyzing" && (
        <div className="flex min-h-[50vh] flex-col items-center justify-center gap-6">
          <div className="relative flex h-24 w-24 items-center justify-center">
            <div className="absolute inset-0 animate-spin rounded-full border-4 border-teal/20 border-t-teal" />
            <ScanFace className="h-9 w-9 text-teal" />
          </div>
          <p className="text-lg font-semibold text-slate">Analyzing…</p>
          <p className="text-sm text-slate-muted">
            Running AI assessment for {selectedClient?.name}
          </p>
        </div>
      )}

      {/* Results */}
      {pageState === "results" && result && (
        <div className="space-y-6">
          <div className="flex flex-col items-center gap-4 rounded-2xl border border-teal/20 bg-gradient-to-br from-teal/5 to-lavender/40 p-6 text-center sm:flex-row sm:text-left">
            <ScoreRing score={result.score} />
            <div>
              <p className="text-sm text-slate-muted">Skin Health — {selectedClient?.name}</p>
              <p className="mt-1 text-2xl font-bold text-slate">
                {result.score >= 80 ? "Excellent" : result.score >= 65 ? "Good" : result.score >= 50 ? "Fair" : "Needs Attention"}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <MetricBadge icon={Layers} label="Skin Type" value={result.skinType} />
            <MetricBadge icon={ScanFace} label="Face Shape" value={result.faceShape} />
            <MetricBadge icon={Palette} label="Undertone" value={result.undertone} />
            <MetricBadge icon={Droplets} label="Hydration" value={result.hydration} />
          </div>

          <div className="rounded-xl border border-slate-100 bg-white p-5">
            <div className="mb-3 flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-teal" />
              <h3 className="font-semibold text-slate">Key Observations</h3>
            </div>
            <ul className="space-y-2">
              {result.observations.map((o) => (
                <li key={o} className="flex items-start gap-2 text-sm text-slate-muted">
                  <ChevronRight className="mt-0.5 h-4 w-4 shrink-0 text-teal" />{o}
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-xl border border-slate-100 bg-white p-5">
            <div className="mb-3 flex items-center gap-2">
              <CheckCircle className="h-4 w-4 text-teal" />
              <h3 className="font-semibold text-slate">Recommendations</h3>
            </div>
            <ul className="space-y-2">
              {result.recommendations.map((rec) => (
                <li key={rec} className="flex items-start gap-2 text-sm text-slate-muted">
                  <ChevronRight className="mt-0.5 h-4 w-4 shrink-0 text-teal" />{rec}
                </li>
              ))}
            </ul>
          </div>

          <div className="flex gap-3">
            <button type="button" onClick={resetAll}
              className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate hover:bg-slate-50">
              <RefreshCw className="h-4 w-4" /> New Session
            </button>
            <button type="button" onClick={() => void saveSession()} disabled={saved}
              className={`flex flex-1 items-center justify-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold text-white shadow-sm transition-all disabled:cursor-not-allowed ${
                saved ? "bg-green-500" : "bg-teal hover:bg-teal-dark"}`}>
              {saved
                ? <><CheckCircle className="h-4 w-4" /> Saved!</>
                : <><ShieldCheck className="h-4 w-4" /> Save to Client</>}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default function SessionsPage() {
  return (
    <>
      <AppHeader title="New Session" subtitle="Run an AI analysis for a client" />
      <div className="p-4 sm:p-8">
        <Suspense fallback={
          <div className="flex h-40 items-center justify-center">
            <div className="h-6 w-6 animate-spin rounded-full border-2 border-teal/20 border-t-teal" />
          </div>
        }>
          <SessionsInner />
        </Suspense>
      </div>
    </>
  );
}
