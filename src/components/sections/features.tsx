
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import {
  CalendarCog,
  ShieldAlert,
  FileUp,
  LayoutGrid,
  PenSquare,
  Bell,
} from "lucide-react";

const features = [
  {
    icon: <CalendarCog className="h-8 w-8 text-primary" />,
    title: "Automatic Schedule Generation",
    description:
      "Utilize GenAI to generate a conflict-free schedule based on your constraints, saving hours of manual work.",
  },
  {
    icon: <ShieldAlert className="h-8 w-8 text-primary" />,
    title: "Conflict Detection",
    description:
      "Instantly identify double-booked rooms, teacher overlaps, and other scheduling conflicts before they become a problem.",
  },
  {
    icon: <FileUp className="h-8 w-8 text-primary" />,
    title: "Easy Data Import",
    description:
      "Import data for teachers, students, rooms, and subjects effortlessly via CSV or Excel files.",
  },
  {
    icon: <LayoutGrid className="h-8 w-8 text-primary" />,
    title: "Multiple Schedule Views",
    description:
      "View schedules by class, teacher, or room. Get a clear overview from any perspective you need.",
  },
  {
    icon: <PenSquare className="h-8 w-8 text-primary" />,
    title: "Manual Adjustments",
    description:
      "Fine-tune the generated schedule with an intuitive interface for any last-minute changes.",
  },
  {
    icon: <Bell className="h-8 w-8 text-primary" />,
    title: "Automated Notifications",
    description:
      "Keep teachers and students informed with automated notifications about their schedules and any updates.",
  },
];

const FeaturesSection = () => (
  <section id="features" className="py-16 sm:py-24 bg-secondary">
    <div className="container mx-auto px-4 md:px-6">
      <div className="text-center">
        <h2 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl font-headline">
          Everything You Need for Perfect Scheduling
        </h2>
        <p className="mt-4 max-w-2xl mx-auto text-lg text-muted-foreground">
          ClassSync provides a comprehensive suite of tools to streamline your
          scheduling process from start to finish.
        </p>
      </div>
      <div className="mt-12 grid gap-8 md:grid-cols-2 lg:grid-cols-3">
        {features.map((feature) => (
          <Card
            key={feature.title}
            className="flex flex-col items-start p-6 transition-all duration-300 hover:scale-105 hover:shadow-xl"
          >
            <div className="mb-4 transition-transform duration-300 group-hover:rotate-6">
              {feature.icon}
            </div>
            <CardHeader className="p-0">
              <CardTitle className="font-headline">{feature.title}</CardTitle>
            </CardHeader>
            <CardDescription className="mt-2 text-base">
              {feature.description}
            </CardDescription>
          </Card>
        ))}
      </div>
    </div>
  </section>
);

export default FeaturesSection;
