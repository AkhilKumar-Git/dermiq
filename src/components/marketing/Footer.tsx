import Link from "next/link";

const footerLinks = [
  { href: "#features", label: "Features" },
  { href: "#how-it-works", label: "How It Works" },
  { href: "/auth/login", label: "Log In" },
  { href: "/auth/signup", label: "Sign Up" },
];

export function Footer() {
  return (
    <footer className="border-t border-slate-100 bg-white px-4 py-12 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-col items-center justify-between gap-8 sm:flex-row">
          <div className="text-center sm:text-left">
            <Link href="/" className="inline-flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-teal">
                <span className="text-sm font-bold text-white">D</span>
              </div>
              <span className="text-xl font-bold text-teal">DermIQ</span>
            </Link>
            <p className="mt-2 text-sm text-slate-muted">
              AI-powered personal styling and skincare, made simple.
            </p>
          </div>

          <nav className="flex flex-wrap items-center justify-center gap-6">
            {footerLinks.map((link) => (
              <Link
                key={link.label}
                href={link.href}
                className="text-sm text-slate-muted transition-colors hover:text-teal"
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </div>

        <div className="mt-8 flex flex-col items-center justify-between gap-4 border-t border-slate-100 pt-8 sm:flex-row">
          <p className="text-xs text-slate-muted">
            &copy; 2026 DermIQ. All rights reserved.
          </p>
          <div className="flex gap-6">
            <Link
              href="#"
              className="text-xs text-slate-muted hover:text-teal"
            >
              Privacy
            </Link>
            <Link href="#" className="text-xs text-slate-muted hover:text-teal">
              Terms
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
