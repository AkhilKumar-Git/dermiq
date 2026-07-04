import Link from "next/link";

interface AuthCardProps {
  title: string;
  description: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
}

export function AuthCard({ title, description, children, footer }: AuthCardProps) {
  return (
    <div className="w-full max-w-md">
      <div className="mb-8">
        <Link href="/" className="mb-6 inline-flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-teal">
            <span className="text-sm font-bold text-white">D</span>
          </div>
          <span className="text-xl font-bold text-teal">DermIQ</span>
        </Link>
        <h1 className="text-2xl font-bold text-slate">{title}</h1>
        <p className="mt-2 text-sm text-slate-muted">{description}</p>
      </div>

      <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
        {children}
      </div>

      {footer && <div className="mt-6 text-center text-sm">{footer}</div>}
    </div>
  );
}
