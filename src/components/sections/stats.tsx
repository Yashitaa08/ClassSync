import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";

const mockSchedule = {
  schedule: [
    { class: 'Section A', teacher: 'Mr. Smith', room: 'Room 101', time: 'Monday 09:00 AM' },
    { class: 'Section C', teacher: 'Dr. Lee', room: 'Science Lab A', time: 'Monday 11:00 AM' },
    { class: 'Section B', teacher: 'Ms. Johnson', room: 'Room 102', time: 'Tuesday 09:00 AM' },
    { class: 'Section C', teacher: 'Ms. Johnson', room: 'Room 102', time: 'Tuesday 10:00 AM' },
    { class: 'Section A', teacher: 'Mr. Smith', room: 'Room 101', time: 'Wednesday 10:00 AM' },
    { class: 'Section B', teacher: 'Dr. Lee', room: 'Science Lab A', time: 'Wednesday 11:00 AM' },
    { class: 'Section C', teacher: 'Mr. Smith', room: 'Room 101', time: 'Friday 09:00 AM' },
    { class: 'Section B', teacher: 'Ms. Johnson', room: 'Room 102', time: 'Thursday 10:00 AM' },
    { class: 'Section A', teacher: 'Ms. Johnson', room: 'Room 102', time: 'Friday 10:00 AM' },
  ],
};

const rooms = ['Room 101', 'Room 102', 'Science Lab A'];
const totalSlots = 5 * 3; // 5 days * 3 slots/day

function calc() {
  const totalClasses = mockSchedule.schedule.length;
  const totalBookedSlots = new Set(mockSchedule.schedule.map((s) => `${s.room}-${s.time}`)).size;
  const totalAvailableSlots = rooms.length * totalSlots;
  const utilization = Math.round((totalBookedSlots / totalAvailableSlots) * 100);
  const uniqueTeachers = new Set(mockSchedule.schedule.map((s) => s.teacher)).size;
  const uniqueSections = new Set(mockSchedule.schedule.map((s) => s.class)).size;
  return { totalClasses, utilization, uniqueTeachers, uniqueSections };
}

export default function StatsSection() {
  const { totalClasses, utilization, uniqueTeachers, uniqueSections } = calc();
  return (
    <section className="py-16 sm:py-24 bg-background">
      <div className="container mx-auto px-4 md:px-6">
        <div className="text-center">
          <h2 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl font-headline">Quick Stats</h2>
          <p className="mt-4 max-w-2xl mx-auto text-lg text-muted-foreground">A snapshot of your timetable performance using sample data.</p>
        </div>
        <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Classes Scheduled</CardTitle>
              <CardDescription>Total number of class sessions.</CardDescription>
            </CardHeader>
            <CardContent><p className="text-4xl font-bold">{totalClasses}</p></CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Room Utilization</CardTitle>
              <CardDescription>Booked vs available slots.</CardDescription>
            </CardHeader>
            <CardContent><p className="text-4xl font-bold">{utilization}%</p></CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Teachers</CardTitle>
              <CardDescription>Unique teachers in schedule.</CardDescription>
            </CardHeader>
            <CardContent><p className="text-4xl font-bold">{uniqueTeachers}</p></CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Sections</CardTitle>
              <CardDescription>Unique class sections.</CardDescription>
            </CardHeader>
            <CardContent><p className="text-4xl font-bold">{uniqueSections}</p></CardContent>
          </Card>
        </div>
      </div>
    </section>
  );
}
