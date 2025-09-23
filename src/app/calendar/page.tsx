'use client';

import { useState } from 'react';
import Header from '@/components/layout/header';
import Footer from '@/components/layout/footer';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

// Using the same mock schedule as the dashboard for consistency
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

const daysOfWeek = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
const timeSlots = ['09:00 AM', '10:00 AM', '11:00 AM'];

type ViewType = 'class' | 'teacher' | 'room';

export default function CalendarPage() {
  const [view, setView] = useState<ViewType>('class');
  const [filter, setFilter] = useState('all');

  const getScheduledItem = (day: string, time: string) => {
    return mockSchedule.schedule.filter(
      (item) => item.time === `${day} ${time}`
    );
  };
  
  const getFilterOptions = () => {
    const options = new Set<string>();
    mockSchedule.schedule.forEach(item => options.add(item[view]));
    return ['all', ...Array.from(options).sort()];
  }

  const filteredSchedule = mockSchedule.schedule.filter(item => {
    if (filter === 'all') return true;
    return item[view] === filter;
  });

  const getFilteredScheduledItem = (day: string, time: string) => {
    return filteredSchedule.filter(
      (item) => item.time === `${day} ${time}`
    );
  };

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Header />
      <main className="flex-1 py-12">
        <div className="container mx-auto px-4 md:px-6">
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold tracking-tight text-foreground sm:text-5xl font-headline">
              Weekly Schedule
            </h1>
            <p className="mt-4 max-w-2xl mx-auto text-lg text-muted-foreground">
              View the generated timetable in a weekly calendar format.
            </p>
          </div>

          <Card>
            <CardHeader>
              <div className="flex justify-between items-center">
                <CardTitle>Calendar View</CardTitle>
                <div className="flex items-center gap-4">
                  <Select value={view} onValueChange={(value) => { setView(value as ViewType); setFilter('all'); }}>
                    <SelectTrigger className="w-[180px]">
                      <SelectValue placeholder="View by" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="class">View by Class</SelectItem>
                      <SelectItem value="teacher">View by Teacher</SelectItem>
                      <SelectItem value="room">View by Room</SelectItem>
                    </SelectContent>
                  </Select>
                   <Select value={filter} onValueChange={setFilter}>
                    <SelectTrigger className="w-[220px]">
                      <SelectValue placeholder="Filter..." />
                    </SelectTrigger>
                    <SelectContent>
                      {getFilterOptions().map(option => (
                        <SelectItem key={option} value={option} className="capitalize">{option}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="border rounded-lg overflow-hidden">
                <Table className="text-xs md:text-sm">
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-[84px] md:w-[100px]">Time</TableHead>
                      {daysOfWeek.map((day) => (
                        <TableHead key={day}>{day}</TableHead>
                      ))}
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {timeSlots.map((time) => (
                      <TableRow key={time}>
                        <TableCell className="font-medium whitespace-nowrap">{time}</TableCell>
                        {daysOfWeek.map((day) => (
                          <TableCell key={day} className="h-20 md:h-24 align-top p-2">
                             <div className="space-y-1">
                                {getFilteredScheduledItem(day, time).map((item, index) => (
                                <div key={index} className="bg-muted p-2 rounded-md text-[10px] md:text-xs">
                                    <p className="font-semibold truncate">{item.class}</p>
                                    <p className="truncate">{item.teacher}</p>
                                    <p className="text-muted-foreground truncate">{item.room}</p>
                                </div>
                                ))}
                            </div>
                          </TableCell>
                        ))}
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
      <Footer />
    </div>
  );
}
