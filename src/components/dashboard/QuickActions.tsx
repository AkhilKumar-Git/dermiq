import Link from "next/link";
import { ScanFace, Shirt, MessageCircle, User } from "lucide-react";

interface Action {
  icon: typeof ScanFace;
  title: string;
  description: string;
  color: string;
  href: string;
  disabled?: boolean;
}

const actions: Action[] = [
  {
    icon: ScanFace,
    title: "Facial Analysis",
    description: "Upload a photo for AI skin & face insights",
    color: "bg-teal/10 text-teal",
    href: "/analysis",
  },
  {
    icon: Shirt,
    title: "Wardrobe Check",
    description: "Get outfit and color palette suggestions",
    color: "bg-lavender text-teal",
    href: "/wardrobe",
  },
  {
    icon: MessageCircle,
    title: "Ask AI Stylist",
    description: "Chat about grooming and skincare",
    color: "bg-teal/10 text-teal",
    href: "/chat",
  },
  {
    icon: User,
    title: "Update Profile",
    description: "Set skin type and style goals",
    color: "bg-slate-100 text-slate-muted",
    href: "/profile",
  },
];

export function QuickActions() {
  return (
    <div>
      <h2 className="mb-4 text-lg font-semibold text-slate">Quick Actions</h2>
      <div className="grid gap-4 sm:grid-cols-2">
        {actions.map((action) => {
          const inner = (
            <>
              <div
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${action.color}`}
              >
                <action.icon className="h-5 w-5" />
              </div>
              <div>
                <p className="font-medium text-slate">{action.title}</p>
                <p className="mt-0.5 text-xs text-slate-muted">
                  {action.description}
                </p>
              </div>
            </>
          );

          if (action.disabled) {
            return (
              <div
                key={action.title}
                className="flex cursor-not-allowed items-start gap-4 rounded-xl border border-slate-100 bg-white p-4 opacity-60"
              >
                {inner}
              </div>
            );
          }

          return (
            <Link
              key={action.title}
              href={action.href}
              className="flex items-start gap-4 rounded-xl border border-slate-100 bg-white p-4 text-left transition-all hover:border-teal/20 hover:shadow-sm"
            >
              {inner}
            </Link>
          );
        })}
      </div>
    </div>
  );
}
