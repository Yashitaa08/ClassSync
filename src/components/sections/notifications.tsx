"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Bell } from "lucide-react";

const initial = [
  { id: 1, text: "Schedule published for Week 12.", read: false },
  { id: 2, text: "Room 102 maintenance on Thursday 2PM.", read: false },
  { id: 3, text: "Dr. Lee swapped Physics with Ms. Johnson (Fri 10AM).", read: true },
];

export default function NotificationsSection() {
  const [items, setItems] = useState(initial);

  function markAll() {
    setItems((prev) => prev.map((n) => ({ ...n, read: true })));
  }

  function toggle(id: number) {
    setItems((prev) => prev.map((n) => (n.id === id ? { ...n, read: !n.read } : n)));
  }

  return (
    <section className="py-16 sm:py-24 bg-secondary">
      <div className="container mx-auto px-4 md:px-6">
        <div className="text-center">
          <h2 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl font-headline flex items-center justify-center gap-2">
            <Bell className="h-7 w-7 text-primary" /> Notifications
          </h2>
          <p className="mt-4 max-w-2xl mx-auto text-lg text-muted-foreground">Keep everyone informed. Interact with sample notifications below.</p>
        </div>
        <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {items.map((n) => (
            <Card key={n.id} className={n.read ? "opacity-70" : ""}>
              <CardHeader>
                <CardTitle className="text-base">{n.text}</CardTitle>
                <CardDescription>Status: {n.read ? "Read" : "Unread"}</CardDescription>
              </CardHeader>
              <CardContent className="flex justify-end">
                <Button size="sm" variant={n.read ? "secondary" : "default"} onClick={() => toggle(n.id)}>
                  {n.read ? "Mark as Unread" : "Mark as Read"}
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
        <div className="mt-6 flex justify-center">
          <Button variant="outline" onClick={markAll}>Mark All as Read</Button>
        </div>
      </div>
    </section>
  );
}
