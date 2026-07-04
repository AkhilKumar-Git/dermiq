import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Sparkles, ScanFace, Shirt, ArrowRight } from "lucide-react";

export function HeroSection() {
  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-lavender/40 to-white px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
      <div className="mx-auto grid max-w-6xl items-center gap-12 lg:grid-cols-2">
        <div className="space-y-8">
          <div className="inline-flex items-center gap-2 rounded-full border border-teal/20 bg-teal/5 px-4 py-1.5">
            <Sparkles className="h-4 w-4 text-teal" />
            <span className="font-mono text-xs font-medium text-teal">
              Powered by GPT-4o Vision
            </span>
          </div>

          <div className="space-y-4">
            <h1 className="text-4xl font-bold leading-tight tracking-tight text-slate sm:text-5xl lg:text-6xl">
              Your Personal AI Stylist & Skin Advisor
            </h1>
            <p className="max-w-lg text-lg text-slate-muted">
              Analyze your features, perfect your wardrobe, and get personalized
              skincare — all in one place.
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <Link href="/auth/signup">
              <Button size="lg" className="w-full sm:w-auto">
                Get Started Free
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
            <a
              href="#features"
              className="text-center text-sm font-medium text-slate-muted hover:text-teal sm:px-4"
            >
              Explore features
            </a>
          </div>

          <div className="flex items-center gap-6 pt-2">
            <div>
              <p className="font-mono text-2xl font-bold text-teal">10K+</p>
              <p className="text-xs text-slate-muted">Analyses run</p>
            </div>
            <div className="h-10 w-px bg-slate-200" />
            <div>
              <p className="font-mono text-2xl font-bold text-teal">4.9</p>
              <p className="text-xs text-slate-muted">Avg. rating</p>
            </div>
            <div className="h-10 w-px bg-slate-200" />
            <div>
              <p className="font-mono text-2xl font-bold text-teal">500+</p>
              <p className="text-xs text-slate-muted">Professionals</p>
            </div>
          </div>
        </div>

        <div className="relative mx-auto w-full max-w-md lg:max-w-none">
          <div className="relative rounded-2xl border border-slate-200 bg-white p-6 shadow-xl shadow-teal/5">
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="h-3 w-3 rounded-full bg-red-400" />
                <div className="h-3 w-3 rounded-full bg-yellow-400" />
                <div className="h-3 w-3 rounded-full bg-green-400" />
              </div>
              <span className="font-mono text-xs text-slate-muted">
                dermiq.app/analysis
              </span>
            </div>

            <div className="space-y-4">
              <div className="flex items-center gap-4 rounded-xl bg-lavender/50 p-4">
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-teal/10">
                  <ScanFace className="h-8 w-8 text-teal" />
                </div>
                <div className="flex-1 space-y-2">
                  <div className="h-3 w-3/4 rounded-full bg-slate-200" />
                  <div className="h-3 w-1/2 rounded-full bg-slate-100" />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                {[
                  { label: "Symmetry", value: "87%" },
                  { label: "Skin Tone", value: "Warm" },
                  { label: "Face Shape", value: "Oval" },
                ].map((metric) => (
                  <div
                    key={metric.label}
                    className="rounded-lg border border-slate-100 bg-white p-3 text-center"
                  >
                    <p className="font-mono text-lg font-bold text-teal">
                      {metric.value}
                    </p>
                    <p className="text-xs text-slate-muted">{metric.label}</p>
                  </div>
                ))}
              </div>

              <div className="flex items-center gap-3 rounded-xl border border-teal/20 bg-teal/5 p-4">
                <Shirt className="h-5 w-5 shrink-0 text-teal" />
                <p className="text-sm text-slate">
                  <span className="font-medium">Wardrobe tip:</span> Earth tones
                  and structured blazers complement your features.
                </p>
              </div>
            </div>
          </div>

          <div className="absolute -bottom-4 -left-4 -z-10 h-full w-full rounded-2xl bg-teal/10" />
        </div>
      </div>
    </section>
  );
}
