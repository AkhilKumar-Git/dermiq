import { UserCircle, Camera, Sparkles } from "lucide-react";

const steps = [
  {
    step: 1,
    icon: UserCircle,
    title: "Create your profile",
    description: "Tell us your skin type and style goals",
  },
  {
    step: 2,
    icon: Camera,
    title: "Upload your photo",
    description: "Facial or full-body, we analyze it with AI",
  },
  {
    step: 3,
    icon: Sparkles,
    title: "Get your results",
    description: "Personalized recommendations in seconds",
  },
];

export function HowItWorksSection() {
  return (
    <section
      id="how-it-works"
      className="bg-slate-50/50 px-4 py-20 sm:px-6 lg:px-8"
    >
      <div className="mx-auto max-w-6xl">
        <div className="mb-12 text-center">
          <p className="mb-2 font-mono text-sm font-medium text-teal">
            How It Works
          </p>
          <h2 className="text-3xl font-bold text-slate sm:text-4xl">
            Three simple steps to your best look
          </h2>
        </div>

        <div className="relative grid gap-8 md:grid-cols-3">
          <div className="absolute left-0 right-0 top-12 hidden h-0.5 bg-gradient-to-r from-transparent via-teal/30 to-transparent md:block" />

          {steps.map((item) => (
            <div key={item.step} className="relative text-center">
              <div className="mx-auto mb-6 flex h-24 w-24 flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white shadow-sm">
                <div className="mb-1 flex h-8 w-8 items-center justify-center rounded-full bg-teal text-sm font-bold text-white">
                  {item.step}
                </div>
                <item.icon className="h-8 w-8 text-teal" />
              </div>
              <h3 className="mb-2 text-lg font-semibold text-slate">
                {item.title}
              </h3>
              <p className="text-sm text-slate-muted">{item.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
