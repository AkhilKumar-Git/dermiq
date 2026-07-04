import { Quote } from "lucide-react";

const testimonials = [
  {
    name: "Priya Sharma",
    role: "Dermatologist, Mumbai",
    quote:
      "DermIQ saves me 20 minutes per client consultation. The AI analysis is surprisingly accurate.",
    initials: "PS",
  },
  {
    name: "Arjun Mehta",
    role: "Fashion Stylist",
    quote:
      "My clients love getting the wardrobe PDF. It makes me look incredibly prepared.",
    initials: "AM",
  },
  {
    name: "Neha Kapoor",
    role: "Salon Owner, Bangalore",
    quote:
      "The skin regime suggestions are spot-on. I've started recommending it to every client.",
    initials: "NK",
  },
];

export function TestimonialsSection() {
  return (
    <section id="testimonials" className="px-4 py-20 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">
        <div className="mb-12 text-center">
          <p className="mb-2 font-mono text-sm font-medium text-teal">
            Testimonials
          </p>
          <h2 className="text-3xl font-bold text-slate sm:text-4xl">
            Loved by professionals and clients
          </h2>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {testimonials.map((testimonial) => (
            <div
              key={testimonial.name}
              className="flex flex-col rounded-2xl border border-slate-100 bg-white p-6 shadow-sm"
            >
              <Quote className="mb-4 h-8 w-8 text-teal/30" />
              <p className="mb-6 flex-1 text-sm leading-relaxed text-slate">
                &ldquo;{testimonial.quote}&rdquo;
              </p>
              <div className="flex items-center gap-3 border-t border-slate-100 pt-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-lavender font-mono text-sm font-bold text-teal">
                  {testimonial.initials}
                </div>
                <div>
                  <p className="text-sm font-semibold text-slate">
                    {testimonial.name}
                  </p>
                  <p className="text-xs text-slate-muted">
                    {testimonial.role}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
