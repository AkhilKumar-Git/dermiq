import {
  ScanFace,
  Shirt,
  Sparkles,
  MessageCircle,
  ClipboardList,
  Shield,
} from "lucide-react";

const features = [
  {
    icon: ScanFace,
    title: "Facial Analysis",
    description:
      "AI-powered face shape, symmetry score, and skin concern detection",
  },
  {
    icon: Shirt,
    title: "Wardrobe Advice",
    description:
      "Upload a full-body photo for personalized outfit and color palette",
  },
  {
    icon: Sparkles,
    title: "Skincare Regime",
    description: "Get a custom AM/PM routine and DIY home tricks",
  },
  {
    icon: MessageCircle,
    title: "AI Stylist Chat",
    description: "Conversational advisor that remembers your preferences",
  },
  {
    icon: ClipboardList,
    title: "Pro Client CRM",
    description: "Manage client sessions, notes, and shareable reports",
  },
  {
    icon: Shield,
    title: "Private & Secure",
    description: "Your photos are stored privately. Delete anytime.",
  },
];

export function FeaturesSection() {
  return (
    <section id="features" className="px-4 py-20 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">
        <div className="mb-12 text-center">
          <p className="mb-2 font-mono text-sm font-medium text-teal">
            Features
          </p>
          <h2 className="text-3xl font-bold text-slate sm:text-4xl">
            Everything you need to look your best
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-slate-muted">
            From AI facial analysis to wardrobe styling and skincare routines —
            DermIQ covers every aspect of personal grooming.
          </p>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((feature) => (
            <div
              key={feature.title}
              className="group rounded-2xl border border-slate-100 bg-lavender/30 p-6 transition-all hover:border-teal/20 hover:bg-lavender/50 hover:shadow-md"
            >
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-teal/10 transition-colors group-hover:bg-teal/20">
                <feature.icon className="h-6 w-6 text-teal" />
              </div>
              <h3 className="mb-2 text-lg font-semibold text-slate">
                {feature.title}
              </h3>
              <p className="text-sm leading-relaxed text-slate-muted">
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
