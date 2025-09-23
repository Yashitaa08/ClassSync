"use client";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";
import Link from "next/link";

const HeroSection = () => (
  <section className="relative w-full py-20 md:py-32 lg:py-40 bg-background overflow-hidden">
    <div className="absolute inset-0 -z-10 h-full w-full bg-background bg-[linear-gradient(to_right,#8080800a_1px,transparent_1px),linear-gradient(to_bottom,#8080800a_1px,transparent_1px)] bg-[size:6rem_4rem]">
      <div className="absolute inset-0 bg-[radial-gradient(circle_500px_at_50%_200px,hsl(var(--primary)/0.1),transparent)]"></div>
    </div>
    <div className="container mx-auto px-4 md:px-6 text-center">
      <h1 className="text-4xl font-bold tracking-tight text-foreground sm:text-5xl md:text-6xl lg:text-7xl font-headline">
        Intelligent Scheduling, Simplified.
      </h1>
      <p className="mt-6 max-w-3xl mx-auto text-lg text-muted-foreground md:text-xl">
        ClassSync automatically plans and organizes class schedules to eliminate
        conflicts and maximize resource utilization.
      </p>
      <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row sm:gap-6">
        <Button asChild size="lg" className="w-full sm:w-auto">
          <Link href="/signup">
            Get Started
            <ArrowRight className="ml-2 h-5 w-5" />
          </Link>
        </Button>
        <Button asChild size="lg" variant="outline" className="w-full sm:w-auto">
          <Link href="/learn-more">Learn More</Link>
        </Button>
      </div>
    </div>
  </section>
);

export default HeroSection;
