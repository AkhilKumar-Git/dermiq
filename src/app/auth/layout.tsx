import Link from "next/link";
import { Sparkles } from "lucide-react";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen">
      <div className="hidden w-1/2 flex-col justify-between bg-gradient-to-br from-teal to-teal-dark p-12 text-white lg:flex">
        <Link href="/" className="inline-flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/20">
            <span className="text-sm font-bold">D</span>
          </div>
          <span className="text-xl font-bold">DermIQ</span>
        </Link>

        <div className="space-y-6">
          <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-1.5">
            <Sparkles className="h-4 w-4" />
            <span className="font-mono text-xs">Powered by GPT-4o Vision</span>
          </div>
          <blockquote className="text-2xl font-medium leading-relaxed">
            &ldquo;The AI analysis saved me 20 minutes per consultation. My
            clients love the personalized reports.&rdquo;
          </blockquote>
          <div>
            <p className="font-semibold">Priya Sharma</p>
            <p className="text-sm text-white/70">Dermatologist, Mumbai</p>
          </div>
        </div>

        <p className="text-sm text-white/50">
          &copy; 2026 DermIQ. Your data stays private.
        </p>
      </div>

      <div className="flex flex-1 items-center justify-center bg-slate-50/50 px-4 py-12 sm:px-6">
        {children}
      </div>
    </div>
  );
}
