
"use client";
import Image from "next/image";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowRight, Check, X } from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { PlaceHolderImages } from "@/lib/placeholder-images";

const viewCards = [
  {
    id: "class-view",
    title: "View by Class",
    description: "See a complete weekly schedule for any class section.",
  },
  {
    id: "teacher-view",
    title: "View by Teacher",
    description: "Check a teacher's availability and assigned classes at a glance.",
  },
  {
    id: "room-view",
    title: "View by Room",
    description: "Monitor room utilization and find available spaces instantly.",
  },
];

const CardsSection = () => {
  const getImage = (id: string) => PlaceHolderImages.find((img) => img.id === id);

  return (
    <section id="viewer" className="py-16 sm:py-24 bg-background">
      <div className="container mx-auto px-4 md:px-6">
        <div className="text-center">
          <h2 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl font-headline">
            Visualize Schedules, Your Way
          </h2>
          <p className="mt-4 max-w-2xl mx-auto text-lg text-muted-foreground">
            Instantly switch between different views to get the insights you need.
          </p>
        </div>
        <div className="mt-12 grid gap-8 md:grid-cols-2 lg:grid-cols-3">
          {viewCards.map((cardData) => {
            const image = getImage(cardData.id);
            return (
              <Card
                key={cardData.title}
                className="group overflow-hidden flex flex-col transition-all duration-300 hover:shadow-xl hover:-translate-y-2"
              >
                <CardHeader>
                  <CardTitle className="font-headline">{cardData.title}</CardTitle>
                </CardHeader>
                <CardContent className="flex-grow">
                  <div className="overflow-hidden rounded-md aspect-video">
                    {image && (
                      <Image
                        src={image.imageUrl}
                        alt={image.description}
                        width={600}
                        height={400}
                        data-ai-hint={image.imageHint}
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                    )}
                  </div>
                  <p className="mt-4 text-muted-foreground">
                    {cardData.description}
                  </p>
                </CardContent>
                <CardFooter>
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button variant="outline" className="w-full">
                        Finalize Schedule
                        <ArrowRight className="ml-2 h-4 w-4" />
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>
                          Are you sure you want to finalize this schedule?
                        </AlertDialogTitle>
                        <AlertDialogDescription>
                          This action will publish the schedule and send
                          notifications to all teachers and students involved. This
                          cannot be easily undone.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>
                          <X className="mr-2 h-4 w-4" />
                          Cancel
                        </AlertDialogCancel>
                        <AlertDialogAction>
                          <Check className="mr-2 h-4 w-4" />
                          Confirm & Publish
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </CardFooter>
              </Card>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default CardsSection;
