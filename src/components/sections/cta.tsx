import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";
import Link from "next/link";

const CtaSection = () => (
  <section className="py-16 sm:py-24 bg-background">
    <div className="container mx-auto px-4 md:px-6">
      <div className="bg-primary text-primary-foreground rounded-lg p-8 md:p-12 text-center shadow-lg">
        <h2 className="text-3xl font-bold tracking-tight sm:text-4xl font-headline">
          Ready to Revolutionize Your Scheduling?
        </h2>
        <p className="mt-4 max-w-2xl mx-auto text-lg text-primary-foreground/80">
          Join hundreds of institutions optimizing their resources with
          ClassSync.
        </p>
        <div className="mt-8">
          <Button asChild size="lg" variant="secondary">
            <Link href="/signup">
              Get Started For Free
              <ArrowRight className="ml-2 h-5 w-5" />
            </Link>
          </Button>
        </div>
      </div>
    </div>
  </section>
);

export default CtaSection;
