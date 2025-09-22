import Header from "@/components/layout/header";
import Footer from "@/components/layout/footer";
import { BookOpenCheck } from "lucide-react";

export default function LearnMorePage() {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Header />
      <main className="flex-1">
        <section className="py-16 sm:py-24">
          <div className="container mx-auto px-4 md:px-6">
            <div className="text-center">
              <BookOpenCheck className="mx-auto h-12 w-12 text-primary" />
              <h1 className="mt-4 text-3xl font-bold tracking-tight text-foreground sm:text-4xl font-headline">
                Learn More About ClassSync
              </h1>
              <p className="mt-4 max-w-2xl mx-auto text-lg text-muted-foreground">
                Discover how our intelligent scheduling platform can
                revolutionize your institution.
              </p>
            </div>

            <div className="mt-12 max-w-4xl mx-auto space-y-8 text-left">
              <div>
                <h2 className="text-2xl font-bold font-headline">
                  The Problem with Manual Scheduling
                </h2>
                <p className="mt-2 text-muted-foreground">
                  Manual scheduling is a time-consuming, error-prone process.
                  It often leads to conflicts, underutilized resources, and
                  frustration for administrators, teachers, and students.
                  Keeping track of countless constraints like teacher
                  availability, room capacity, and student requirements is a
                  monumental task.
                </p>
              </div>

              <div>
                <h2 className="text-2xl font-bold font-headline">
                  Our Intelligent Solution
                </h2>
                <p className="mt-2 text-muted-foreground">
                  ClassSync leverages the power of generative AI to automate the
                  entire scheduling process. Our smart algorithm considers all
                  your constraints and generates a conflict-free, optimized
                  schedule in minutes, not weeks. This frees up valuable time
                  for your administrative staff to focus on more important
                  tasks.
                </p>
              </div>

              <div>
                <h2 className="text-2xl font-bold font-headline">
                  Key Features
                </h2>
                <ul className="mt-2 list-disc list-inside text-muted-foreground space-y-2">
                  <li>
                    <strong>Automatic Schedule Generation:</strong> Let our AI
                    do the heavy lifting.
                  </li>
                  <li>
                    <strong>Conflict Detection:</strong> Instantly identify and
                    resolve any scheduling issues.
                  </li>
                  <li>
                    <strong>Multiple Views:</strong> Visualize schedules by
                    class, teacher, or room for complete clarity.
                  </li>
                  <li>
                    <strong>Easy Adjustments:</strong> Make manual tweaks to
                    the generated schedule with a simple drag-and-drop
                    interface.
                  </li>
                  <li>
                    <strong>Automated Notifications:</strong> Keep everyone in
                    the loop with automatic updates.
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
