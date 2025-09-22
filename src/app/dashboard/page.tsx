
'use client';

import { useState } from 'react';
import {
  autoGenerateSchedule,
  AutoGenerateScheduleInput,
  AutoGenerateScheduleOutput,
} from '@/ai/flows/auto-generate-schedule';
import {
  detectScheduleConflicts,
  DetectScheduleConflictsInput,
  DetectScheduleConflictsOutput,
} from '@/ai/flows/detect-schedule-conflicts';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Loader2, AlertCircle, CheckCircle, ArrowRight } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import Header from '@/components/layout/header';
import Footer from '@/components/layout/footer';

// Mock data - in a real app, this would come from a database
const mockScheduleInput: AutoGenerateScheduleInput = {
    teachers: [
        { id: 't1', name: 'Mr. Smith', availability: [{ day: 'Monday', slots: [1, 2] }, { day: 'Wednesday', slots: [1] }] },
        { id: 't2', name: 'Ms. Johnson', availability: [{ day: 'Tuesday', slots: [1, 2] }, { day: 'Thursday', slots: [2] }] },
    ],
    rooms: [
        { id: 'r1', name: 'Room 101', capacity: 30 },
        { id: 'r2', name: 'Room 102', capacity: 25 },
    ],
    subjects: [
        { id: 's1', name: 'Math', teacherId: 't1', duration: 1 },
        { id: 's2', name: 'Science', teacherId: 't2', duration: 1 },
        { id: 's3', name: 'History', teacherId: 't1', duration: 1 },
    ],
    sections: [
        { id: 'secA', name: 'Section A', studentCount: 28, subjectIds: ['s1', 's2'] },
        { id: 'secB', name: 'Section B', studentCount: 22, subjectIds: ['s2', 's3'] },
    ],
    timeSlots: [
        { id: 1, day: 'Monday', time: '9:00 AM' },
        { id: 2, day: 'Monday', time: '10:00 AM' },
        { id: 3, day: 'Tuesday', time: '9:00 AM' },
        { id: 4, day: 'Tuesday', time: '10:00 AM' },
        { id: 5, day: 'Wednesday', time: '9:00 AM' },
    ],
};

export default function DashboardPage() {
  const [schedule, setSchedule] = useState<AutoGenerateScheduleOutput | null>(null);
  const [conflicts, setConflicts] = useState<DetectScheduleConflictsOutput | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isCheckingConflicts, setIsCheckingConflicts] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleGenerateSchedule = async () => {
    setIsLoading(true);
    setError(null);
    setSchedule(null);
    setConflicts(null);
    try {
      const result = await autoGenerateSchedule(mockScheduleInput);
      setSchedule(result);
    } catch (e) {
      setError('Failed to generate schedule. Please try again.');
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  const handleConflictCheck = async () => {
    if (!schedule) return;
    setIsCheckingConflicts(true);
    setError(null);
    setConflicts(null);
    try {
      const input: DetectScheduleConflictsInput = {
        scheduleData: JSON.stringify(schedule.schedule),
      };
      const result = await detectScheduleConflicts(input);
      setConflicts(result);
    } catch (e) {
      setError('Failed to check for conflicts. Please try again.');
      console.error(e);
    } finally {
      setIsCheckingConflicts(false);
    }
  };

  const renderScheduleTable = (data: any[], view: 'class' | 'teacher' | 'room') => {
    const groupedData = data.reduce((acc, item) => {
        const key = item[view];
        if (!acc[key]) {
            acc[key] = [];
        }
        acc[key].push(item);
        return acc;
    }, {} as Record<string, any[]>);

    return (
         <div className="space-y-4">
            {Object.entries(groupedData).map(([key, items]) => (
                <Card key={key}>
                    <CardHeader>
                        <CardTitle className="capitalize">{view}: {key}</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Time</TableHead>
                                    <TableHead>Class</TableHead>
                                    <TableHead>Teacher</TableHead>
                                    <TableHead>Room</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {items.map((item, index) => (
                                    <TableRow key={index}>
                                        <TableCell>{item.time}</TableCell>
                                        <TableCell>{item.class}</TableCell>
                                        <TableCell>{item.teacher}</TableCell>
                                        <TableCell>{item.room}</TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </CardContent>
                </Card>
            ))}
        </div>
    )
  };

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Header />
      <main className="flex-1 py-12">
        <div className="container mx-auto px-4 md:px-6">
          <div className="text-center mb-12">
            <h1 className="text-4xl font-bold tracking-tight text-foreground sm:text-5xl font-headline">
              Scheduling Dashboard
            </h1>
            <p className="mt-4 max-w-2xl mx-auto text-lg text-muted-foreground">
              Generate, view, and manage your school's timetable with the power of AI.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
            <Card>
              <CardHeader>
                <CardTitle>Automatic Schedule Generation</CardTitle>
                <CardDescription>
                  Click the button to generate a new, conflict-free schedule based on your institution's data.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button onClick={handleGenerateSchedule} disabled={isLoading} className="w-full">
                  {isLoading ? <Loader2 className="animate-spin" /> : 'Generate Schedule'}
                  {!isLoading && <ArrowRight className="ml-2 h-4 w-4" />}
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Conflict Detection</CardTitle>
                <CardDescription>
                  After generating a schedule, check it for any potential conflicts or issues.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button onClick={handleConflictCheck} disabled={!schedule || isCheckingConflicts} className="w-full">
                  {isCheckingConflicts ? <Loader2 className="animate-spin" /> : 'Check for Conflicts'}
                  {!isCheckingConflicts && <AlertCircle className="ml-2 h-4 w-4" />}
                </Button>
              </CardContent>
            </Card>
          </div>
          
          {error && (
            <div className="mt-8 text-center text-red-500">
                <p>{error}</p>
            </div>
           )}

          {schedule && (
            <Card className="mt-8">
              <CardHeader>
                <CardTitle>Generated Schedule</CardTitle>
                <CardDescription>Here is the optimized schedule. You can view it by class, teacher, or room.</CardDescription>
              </CardHeader>
              <CardContent>
                <Tabs defaultValue="class">
                  <TabsList>
                    <TabsTrigger value="class">By Class</TabsTrigger>
                    <TabsTrigger value="teacher">By Teacher</TabsTrigger>
                    <TabsTrigger value="room">By Room</TabsTrigger>
                  </TabsList>
                  <TabsContent value="class">{renderScheduleTable(schedule.schedule, 'class')}</TabsContent>
                  <TabsContent value="teacher">{renderScheduleTable(schedule.schedule, 'teacher')}</TabsContent>
                  <TabsContent value="room">{renderScheduleTable(schedule.schedule, 'room')}</TabsContent>
                </Tabs>
              </CardContent>
            </Card>
          )}

          {conflicts && (
            <Card className="mt-8">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  {conflicts.conflicts.length > 0 ? (
                    <AlertCircle className="text-destructive" />
                  ) : (
                    <CheckCircle className="text-green-500" />
                  )}
                  Conflict Check Results
                </CardTitle>
                <CardDescription>
                  {conflicts.conflicts.length > 0
                    ? `Found ${conflicts.conflicts.length} conflict(s).`
                    : 'No conflicts found! The schedule is valid.'}
                </CardDescription>
              </CardHeader>
              {conflicts.conflicts.length > 0 && (
                <CardContent>
                  <ul className="space-y-2">
                    {conflicts.conflicts.map((conflict, index) => (
                      <li key={index} className="p-3 bg-muted rounded-md">
                        <p className="font-semibold">{conflict.type}</p>
                        <p className="text-sm text-muted-foreground">{conflict.details}</p>
                        <p className="text-xs mt-1">Affected: {conflict.affectedEntities.join(', ')}</p>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              )}
            </Card>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}
