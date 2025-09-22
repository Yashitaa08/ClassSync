
'use client';

import { BarChart, PieChart, Pie, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Cell } from 'recharts';
import Header from '@/components/layout/header';
import Footer from '@/components/layout/footer';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { ChartContainer, ChartTooltip, ChartTooltipContent, ChartLegend, ChartLegendContent } from '@/components/ui/chart';
import { useTheme } from '@/components/providers/theme-provider';
import { themes } from '@/lib/themes';

// Using mock data similar to the dashboard for analytics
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
const teachers = ['Mr. Smith', 'Ms. Johnson', 'Dr. Lee'];
const totalSlots = 5 * 3; // 5 days * 3 slots/day

// Analytics calculations
const calculateAnalytics = () => {
  const roomUsage = rooms.map(room => ({
    name: room,
    classes: mockSchedule.schedule.filter(s => s.room === room).length
  }));

  const teacherWorkload = teachers.map(teacher => ({
    name: teacher,
    classes: mockSchedule.schedule.filter(s => s.teacher === teacher).length
  }));
  
  const totalClasses = mockSchedule.schedule.length;
  const totalBookedSlots = new Set(mockSchedule.schedule.map(s => `${s.room}-${s.time}`)).size;
  const totalAvailableSlots = rooms.length * totalSlots;
  const utilization = (totalBookedSlots / totalAvailableSlots) * 100;

  return { roomUsage, teacherWorkload, totalClasses, utilization: utilization.toFixed(2) };
}

export default function ReportsPage() {
  const { roomUsage, teacherWorkload, totalClasses, utilization } = calculateAnalytics();
  const { theme: mode } = useTheme()
  const theme = themes.find((theme) => theme.name === mode)

  const roomChartConfig = {
    classes: {
      label: 'Classes',
    },
    ...rooms.reduce((acc, room, index) => ({
      ...acc,
      [room]: {
        label: room,
        color: `hsl(var(--chart-${index + 1}))`,
      },
    }), {}),
  }

  const teacherChartConfig = {
    classes: {
      label: 'Classes',
    },
     ...teachers.reduce((acc, teacher, index) => ({
      ...acc,
      [teacher]: {
        label: teacher,
        color: `hsl(var(--chart-${index + 1}))`,
      },
    }), {}),
  };

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Header />
      <main className="flex-1 py-12">
        <div className="container mx-auto px-4 md:px-6">
          <div className="text-center mb-12">
            <h1 className="text-4xl font-bold tracking-tight text-foreground sm:text-5xl font-headline">
              Reports & Analytics
            </h1>
            <p className="mt-4 max-w-2xl mx-auto text-lg text-muted-foreground">
              Visualize scheduling data to gain insights into resource utilization and workload distribution.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-8">
             <Card>
                <CardHeader>
                    <CardTitle>Total Classes Scheduled</CardTitle>
                    <CardDescription>The total number of classes in the generated schedule.</CardDescription>
                </CardHeader>
                <CardContent>
                    <p className="text-4xl font-bold">{totalClasses}</p>
                </CardContent>
            </Card>
             <Card>
                <CardHeader>
                    <CardTitle>Room Utilization</CardTitle>
                    <CardDescription>The percentage of available time slots that are currently booked.</CardDescription>
                </CardHeader>
                <CardContent>
                    <p className="text-4xl font-bold">{utilization}%</p>
                </CardContent>
            </Card>
             <Card>
                <CardHeader>
                    <CardTitle>Total Teachers</CardTitle>
                     <CardDescription>The total number of unique teachers in the schedule.</CardDescription>
                </CardHeader>
                <CardContent>
                    <p className="text-4xl font-bold">{teachers.length}</p>
                </CardContent>
            </Card>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <Card>
              <CardHeader>
                <CardTitle>Room Utilization</CardTitle>
                <CardDescription>Number of classes scheduled per room.</CardDescription>
              </CardHeader>
              <CardContent>
                <ChartContainer config={roomChartConfig} className="min-h-[200px] w-full">
                  <BarChart accessibilityLayer data={roomUsage}>
                    <CartesianGrid vertical={false} />
                    <XAxis dataKey="name" tickLine={false} tickMargin={10} axisLine={false} />
                    <YAxis />
                    <Tooltip content={<ChartTooltip contentStyle={theme?.cssVars[mode === 'dark' ? 'dark' : 'light']['tooltip']} />} />
                    <Legend content={<ChartLegend />} />
                    <Bar dataKey="classes" radius={4}>
                      {roomUsage.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={`hsl(var(--chart-${index + 1}))`} />
                      ))}
                    </Bar>
                  </BarChart>
                </ChartContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Teacher Workload</CardTitle>
                <CardDescription>Number of classes assigned per teacher.</CardDescription>
              </CardHeader>
              <CardContent  className="flex items-center justify-center [&>div]:w-full">
                 <ChartContainer
                    config={teacherChartConfig}
                    className="mx-auto aspect-square max-h-[300px]"
                    >
                    <PieChart>
                        <Tooltip
                        cursor={false}
                        content={<ChartTooltip hideLabel />}
                        />
                        <Pie
                        data={teacherWorkload}
                        dataKey="classes"
                        nameKey="name"
                        innerRadius={60}
                        strokeWidth={5}
                        >
                        {teacherWorkload.map((entry, index) => (
                            <Cell
                            key={`cell-${index}`}
                            fill={teacherChartConfig[entry.name as keyof typeof teacherChartConfig]?.color}
                            />
                        ))}
                        </Pie>
                        <Legend content={<ChartLegend />} />
                    </PieChart>
                </ChartContainer>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
