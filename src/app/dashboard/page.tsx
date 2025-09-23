'use client';

import { useState, useEffect } from 'react';
import { getAuth, onAuthStateChanged, User } from 'firebase/auth';
import app from '@/lib/firebase';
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
import { Loader2, AlertCircle, CheckCircle, ArrowRight, Edit } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import Header from '@/components/layout/header';
import Footer from '@/components/layout/footer';

// Mock data - in a real app, this would come from a database
const mockScheduleInput: AutoGenerateScheduleInput = {
    teachers: [
        { id: 't1', name: 'Mr. Smith', availability: [{ day: 'Monday', slots: [1, 2] }, { day: 'Wednesday', slots: [1, 2] }, { day: 'Friday', slots: [1] }] },
        { id: 't2', name: 'Ms. Johnson', availability: [{ day: 'Tuesday', slots: [1, 2] }, { day: 'Thursday', slots: [1, 2] }] },
        { id: 't3', name: 'Dr. Lee', availability: [{ day: 'Monday', slots: [3] }, { day: 'Wednesday', slots: [3] }, { day: 'Friday', slots: [2, 3] }] },
    ],
    rooms: [
        { id: 'r1', name: 'Room 101', capacity: 30 },
        { id: 'r2', name: 'Room 102', capacity: 25 },
        { id: 'r3', name: 'Science Lab A', capacity: 20 },
    ],
    subjects: [
        { id: 's1', name: 'Algebra II', teacherId: 't1', duration: 1 },
        { id: 's2', name: 'Chemistry', teacherId: 't2', duration: 1 },
        { id: 's3', name: 'World History', teacherId: 't1', duration: 1 },
        { id: 's4', name: 'Physics', teacherId: 't3', duration: 1 },
        { id: 's5', name: 'Literature', teacherId: 't2', duration: 1 },
    ],
    sections: [
        { id: 'secA', name: 'Section A', studentCount: 28, subjectIds: ['s1', 's2', 's5'] },
        { id: 'secB', name: 'Section B', studentCount: 22, subjectIds: ['s2', 's3', 's4'] },
        { id: 'secC', name: 'Section C', studentCount: 18, subjectIds: ['s1', 's4', 's5'] },
    ],
    timeSlots: [
        { id: 1, day: 'Monday', time: '09:00 AM' },
        { id: 2, day: 'Monday', time: '10:00 AM' },
        { id: 3, day: 'Monday', time: '11:00 AM' },
        { id: 4, day: 'Tuesday', time: '09:00 AM' },
        { id: 5, day: 'Tuesday', time: '10:00 AM' },
        { id: 6, day: 'Wednesday', time: '09:00 AM' },
        { id: 7, day: 'Wednesday', time: '10:00 AM' },
        { id: 8, day: 'Wednesday', time: '11:00 AM' },
        { id: 9, day: 'Thursday', time: '09:00 AM' },
        { id: 10, day: 'Thursday', time: '10:00 AM' },
        { id: 11, day: 'Friday', time: '09:00 AM' },
        { id: 12, day: 'Friday', time: '10:00 AM' },
        { id: 13, day: 'Friday', time: '11:00 AM' },
    ],
};

// Example of a schedule with a conflict for testing
const conflictingScheduleForTesting = {
    "schedule": [
        { "class": "Section A", "teacher": "Mr. Smith", "room": "Room 101", "time": "Monday 09:00 AM" },
        { "class": "Section B", "teacher": "Mr. Smith", "room": "Room 102", "time": "Monday 09:00 AM" }
    ]
}

const getUserRole = (email: string | null) => {
  if (!email) return "Guest";
  if (email === "admin@example.com") return "Admin";
  if (email === "teacher@example.com") return "Teacher";
  if (email === "student@example.com") return "Student";
  return "User";
};

export default function DashboardPage() {
  const [schedule, setSchedule] = useState<AutoGenerateScheduleOutput | null>(null);
  const [conflicts, setConflicts] = useState<DetectScheduleConflictsOutput | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isCheckingConflicts, setIsCheckingConflicts] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const auth = getAuth(app);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
    });
    return () => unsubscribe();
  }, [auth]);

  const userRole = getUserRole(user?.email || null);

  const [editOpen, setEditOpen] = useState(false);
  const [editItem, setEditItem] = useState<{ class: string; teacher: string; room: string; time: string } | null>(null);
  const [editRoom, setEditRoom] = useState<string>('');
  const [editTime, setEditTime] = useState<string>('');

  const timeOptions = mockScheduleInput.timeSlots.map((t) => `${t.day} ${t.time}`);
  const roomOptions = mockScheduleInput.rooms.map((r) => r.name);

  function onAdjust(item: { class: string; teacher: string; room: string; time: string }) {
    setEditItem(item);
    setEditRoom(item.room);
    setEditTime(item.time);
    setEditOpen(true);
  }

  function saveAdjustment() {
    if (!schedule || !editItem) return;
    const idx = schedule.schedule.findIndex(
      (s) => s.class === editItem.class && s.teacher === editItem.teacher && s.room === editItem.room && s.time === editItem.time
    );
    if (idx >= 0) {
      const next = [...schedule.schedule];
      next[idx] = { ...next[idx], room: editRoom, time: editTime };
      setSchedule({ schedule: next });
    }
    setEditOpen(false);
  }

  const handleGenerateSchedule = async () => {
    setIsLoading(true);
    setError(null);
    setSchedule(null);
    setConflicts(null);
    try {
      const result = await autoGenerateSchedule(mockScheduleInput);
      // Sort schedule by time
      result.schedule.sort((a, b) => a.time.localeCompare(b.time));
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
      // To test the conflict UI, you can uncomment the line below
      // const scheduleData = { schedule: conflictingScheduleForTesting.schedule };
      const scheduleData = schedule;

      const input: DetectScheduleConflictsInput = {
        scheduleData: JSON.stringify(scheduleData.schedule),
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
            {Object.keys(groupedData).sort().map((key) => (
                <Card key={key}>
                    <CardHeader>
                        <CardTitle className="capitalize">{view}: {key}</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <Table className="text-xs md:text-sm">
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Time</TableHead>
                                    <TableHead>Class</TableHead>
                                    <TableHead>Teacher</TableHead>
                                    <TableHead>Room</TableHead>
                                    <TableHead className="text-right">Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {groupedData[key].map((item: any, index: number) => (
                                    <TableRow key={index}>
                                        <TableCell className="whitespace-nowrap">{item.time}</TableCell>
                                        <TableCell className="truncate max-w-[120px] md:max-w-none">{item.class}</TableCell>
                                        <TableCell className="truncate max-w-[120px] md:max-w-none">{item.teacher}</TableCell>
                                        <TableCell className="truncate max-w-[120px] md:max-w-none">{item.room}</TableCell>
                                        <TableCell className="text-right">
                                            <Button variant="ghost" size="icon" onClick={() => onAdjust(item)}>
                                                <Edit className="h-4 w-4" />
                                                <span className="sr-only">Adjust</span>
                                            </Button>
                                        </TableCell>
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
              {userRole} Dashboard
            </h1>
            <p className="mt-4 max-w-2xl mx-auto text-lg text-muted-foreground">
              Welcome, {user?.displayName || user?.email}! Generate, view, and manage your school's timetable.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
            <Card className="transition-all duration-300 hover:shadow-xl hover:-translate-y-1">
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

            <Card className="transition-all duration-300 hover:shadow-xl hover:-translate-y-1">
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
                <div className="flex justify-end gap-2 mb-4">
                  <Button variant="outline" onClick={() => {
                    if (!schedule) return;
                    const headers = ['class','teacher','room','time'];
                    const rows = schedule.schedule.map((s) => headers.map((h) => (s as any)[h]));
                    const csv = [headers.join(','), ...rows.map((r) => r.map((v) => String(v)).join(','))].join('\n');
                    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
                    const url = URL.createObjectURL(blob);
                    const a = document.createElement('a');
                    a.href = url;
                    a.download = 'schedule.csv';
                    a.click();
                    URL.revokeObjectURL(url);
                  }}>Export CSV</Button>
                  <Button variant="secondary" onClick={() => {
                    if (!schedule) return;
                    navigator.clipboard.writeText(JSON.stringify(schedule, null, 2));
                  }}>Copy JSON</Button>
                </div>
                <Tabs defaultValue="class">
                  <TabsList className="grid w-full grid-cols-3">
                    <TabsTrigger value="class">By Class</TabsTrigger>
                    <TabsTrigger value="teacher">By Teacher</TabsTrigger>
                    <TabsTrigger value="room">By Room</TabsTrigger>
                  </TabsList>
                  <TabsContent value="class" className="mt-4">{renderScheduleTable(schedule.schedule, 'class')}</TabsContent>
                  <TabsContent value="teacher" className="mt-4">{renderScheduleTable(schedule.schedule, 'teacher')}</TabsContent>
                  <TabsContent value="room" className="mt-4">{renderScheduleTable(schedule.schedule, 'room')}</TabsContent>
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
                    ? `Found ${conflicts.conflicts.length} conflict(s). Review the details below.`
                    : 'No conflicts found! The schedule is valid.'}
                </CardDescription>
              </CardHeader>
              {conflicts.conflicts.length > 0 && (
                <CardContent>
                  <ul className="space-y-4">
                    {conflicts.conflicts.map((conflict, index) => (
                      <li key={index} className="p-4 bg-muted rounded-lg border border-destructive/50">
                        <div className="flex items-start gap-3">
                          <AlertCircle className="h-5 w-5 text-destructive flex-shrink-0 mt-0.5" />
                          <div className="flex-grow">
                            <p className="font-semibold text-foreground">{conflict.type}</p>
                            <p className="text-sm text-muted-foreground">{conflict.details}</p>
                            <p className="text-xs mt-2 text-muted-foreground">
                                <span className="font-medium text-foreground">Affected: </span> 
                                {conflict.affectedEntities.join(', ')}
                            </p>
                          </div>
                        </div>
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

      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Adjust Schedule Item</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <p className="text-sm text-muted-foreground">Class</p>
              <p className="font-medium">{editItem?.class}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Teacher</p>
              <p className="font-medium">{editItem?.teacher}</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <p className="text-sm mb-2">Room</p>
                <Select value={editRoom} onValueChange={setEditRoom}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select room" />
                  </SelectTrigger>
                  <SelectContent>
                    {roomOptions.map((r) => (
                      <SelectItem key={r} value={r}>{r}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <p className="text-sm mb-2">Time</p>
                <Select value={editTime} onValueChange={setEditTime}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select time" />
                  </SelectTrigger>
                  <SelectContent>
                    {timeOptions.map((t) => (
                      <SelectItem key={t} value={t}>{t}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="secondary" onClick={() => setEditOpen(false)}>Cancel</Button>
            <Button onClick={saveAdjustment}>Save</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
