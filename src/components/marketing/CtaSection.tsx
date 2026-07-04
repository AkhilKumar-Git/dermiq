import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";

export function CtaSection() {
  return (
    <section className="px-4 py-20 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">
        <div className="relative overflow-hidden rounded-3xl bg-teal px-8 py-16 text-center sm:px-16">
          <div className="absolute -right-8 -top-8 h-40 w-40 rounded-full bg-white/10" />
          <div className="absolute -bottom-12 -left-12 h-48 w-48 rounded-full bg-white/5" />

          <div className="relative z-10">
            <h2 className="mb-4 text-3xl font-bold text-white sm:text-4xl">
              Ready to look your best?
            </h2>
            <p className="mx-auto mb-8 max-w-xl text-teal-light/90">
              Join hundreds of professionals and consumers already using DermIQ.
            </p>
            <Link href="/auth/signup">
              <Button
                size="lg"
                className="bg-white text-teal hover:bg-white/90"
              >
                Get Started Free
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
