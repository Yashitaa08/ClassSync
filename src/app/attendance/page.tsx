'use client';

import { useMemo, useState } from 'react';
import Header from '@/components/layout/header';
import Footer from '@/components/layout/footer';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';

// Dummy data for sections and students
const sections = ['Section A', 'Section B', 'Section C'] as const;
type Section = typeof sections[number];

const teacherBySection: Record<Section, string> = {
  'Section A': 'Mr. Smith',
  'Section B': 'Ms. Johnson',
  'Section C': 'Dr. Lee',
};

interface Student {
  id: string;
  name: string;
  rollNo: string;
}

const studentsBySection: Record<Section, Student[]> = {
  'Section A': [
    { id: 'A-001', name: 'Alice Johnson', rollNo: 'A01' },
    { id: 'A-002', name: 'Brian Lee', rollNo: 'A02' },
    { id: 'A-003', name: 'Carmen Diaz', rollNo: 'A03' },
    { id: 'A-004', name: 'Daniel Kim', rollNo: 'A04' },
    { id: 'A-005', name: 'Evelyn Ross', rollNo: 'A05' },
  ],
  'Section B': [
    { id: 'B-001', name: 'Frank Miller', rollNo: 'B01' },
    { id: 'B-002', name: 'Grace Patel', rollNo: 'B02' },
    { id: 'B-003', name: 'Hannah Wu', rollNo: 'B03' },
    { id: 'B-004', name: 'Ian Clark', rollNo: 'B04' },
    { id: 'B-005', name: 'Jasmine Ali', rollNo: 'B05' },
  ],
  'Section C': [
    { id: 'C-001', name: 'Kevin Brown', rollNo: 'C01' },
    { id: 'C-002', name: 'Linda Zhang', rollNo: 'C02' },
    { id: 'C-003', name: 'Mohammed Khan', rollNo: 'C03' },
    { id: 'C-004', name: 'Nina Petrova', rollNo: 'C04' },
    { id: 'C-005', name: 'Owen Garcia', rollNo: 'C05' },
  ],
};

type AttendanceRecord = Record<string, boolean>; // studentId -> present

function formatDateForInput(date: Date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function makeKey(date: string, section: Section) {
  return `${date}|${section}`;
}

type FilterType = 'all' | 'present' | 'absent';

export default function AttendancePage() {
  const [date, setDate] = useState<string>(formatDateForInput(new Date()));
  const [section, setSection] = useState<Section>('Section A');
  const [filter, setFilter] = useState<FilterType>('all');
  const [store, setStore] = useState<Record<string, AttendanceRecord>>({});

  const key = makeKey(date, section);
  const students = studentsBySection[section];
  const teacher = teacherBySection[section];
  const record: AttendanceRecord = useMemo(() => (
    store[key] ?? Object.fromEntries(students.map(s => [s.id, false]))
  ), [store, key, students]);

  const presentCount = Object.values(record).filter(Boolean).length;
  const absentCount = students.length - presentCount;
  const presentPct = students.length ? Math.round((presentCount / students.length) * 100) : 0;

  function updateRecord(next: AttendanceRecord) {
    setStore(prev => ({ ...prev, [key]: next }));
  }

  function toggleStudent(id: string) {
    const next = { ...record, [id]: !record[id] };
    updateRecord(next);
  }

  function markAll(present: boolean) {
    const next = Object.fromEntries(Object.keys(record).map(id => [id, present])) as AttendanceRecord;
    updateRecord(next);
  }

  function clearMarks() {
    const next = Object.fromEntries(Object.keys(record).map(id => [id, false])) as AttendanceRecord;
    updateRecord(next);
  }

  function exportCSV() {
    const headers = ['date','section','teacher','rollNo','student','present'];
    const rows = students.map(s => [date, section, teacher, s.rollNo, s.name, record[s.id] ? 'yes' : 'no']);
    const csv = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `attendance-${section}-${date}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  const filtered = students.filter(s => {
    if (filter === 'present') return !!record[s.id];
    if (filter === 'absent') return !record[s.id];
    return true;
  });

  const datesForSection = useMemo(() => {
    const fromStore = Object.keys(store)
      .filter((k) => k.endsWith(`|${section}`))
      .map((k) => k.split('|')[0]);
    const set = new Set<string>([date, ...fromStore]);
    return Array.from(set).sort((a, b) => b.localeCompare(a));
  }, [store, section, date]);

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Header />
      <main className="flex-1 py-12">
        <div className="container mx-auto px-4 md:px-6">
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold tracking-tight text-foreground sm:text-5xl font-headline">Attendance</h1>
            <p className="mt-4 max-w-2xl mx-auto text-lg text-muted-foreground">Mark daily attendance for each section using demo data. All changes are kept locally for this session.</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Controls</CardTitle>
                <CardDescription>Select date, section, and filters</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="date">Date</Label>
                    <Input id="date" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
                  </div>
                  <div className="space-y-2">
                    <Label>Section</Label>
                    <Select value={section} onValueChange={(v) => setSection(v as Section)}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select section" />
                      </SelectTrigger>
                      <SelectContent>
                        {sections.map(sec => (
                          <SelectItem key={sec} value={sec}>{sec}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <Button className="w-full" variant="secondary" onClick={() => markAll(true)}>Mark All Present</Button>
                  <Button className="w-full" variant="outline" onClick={() => markAll(false)}>Mark All Absent</Button>
                  <Button className="w-full" variant="ghost" onClick={clearMarks}>Clear</Button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label>Filter</Label>
                    <Select value={filter} onValueChange={(v) => setFilter(v as FilterType)}>
                      <SelectTrigger>
                        <SelectValue placeholder="Filter" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All</SelectItem>
                        <SelectItem value="present">Present</SelectItem>
                        <SelectItem value="absent">Absent</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="flex items-end gap-2 sm:col-span-2">
                    <Button className="w-full sm:w-auto" onClick={exportCSV}>Export CSV</Button>
                    <Button className="w-full sm:w-auto" variant="secondary" onClick={() => navigator.clipboard.writeText(JSON.stringify({ date, section, teacher, record }, null, 2))}>Copy JSON</Button>
                  </div>
            </div>
            <div className="space-y-2">
              <Label>Saved Dates</Label>
              <div className="flex flex-wrap gap-2">
                {datesForSection.map((d) => {
                  const rec = store[makeKey(d, section)];
                  const pc = rec ? Object.values(rec).filter(Boolean).length : 0;
                  return (
                    <Button key={d} size="sm" variant={d === date ? 'default' : 'outline'} onClick={() => setDate(d)}>
                      {d}
                      <span className="ml-2 text-xs opacity-80">{pc}/{students.length}</span>
                    </Button>
                  );
                })}
              </div>
            </div>
          </CardContent>
        </Card>

            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle>Students</CardTitle>
                <CardDescription>{section} · {date} · Teacher: {teacher}</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="w-full overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="w-[100px]">Roll No</TableHead>
                        <TableHead>Student</TableHead>
                        <TableHead className="w-[140px]">Status</TableHead>
                        <TableHead className="w-[120px] text-right">Toggle</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filtered.map((s) => (
                        <TableRow key={s.id}>
                          <TableCell className="font-medium">{s.rollNo}</TableCell>
                          <TableCell>{s.name}</TableCell>
                          <TableCell>
                            {record[s.id] ? (
                              <span className="text-green-600 dark:text-green-400">Present</span>
                            ) : (
                              <span className="text-red-600 dark:text-red-400">Absent</span>
                            )}
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="inline-flex items-center gap-2">
                              <Label htmlFor={`sw-${s.id}`} className="text-sm">{record[s.id] ? 'Yes' : 'No'}</Label>
                              <Switch id={`sw-${s.id}`} checked={!!record[s.id]} onCheckedChange={() => toggleStudent(s.id)} />
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Summary</CardTitle>
                <CardDescription>Overview for {section} on {date} — {teacher}</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="rounded-lg border p-4">
                    <p className="text-muted-foreground">Students</p>
                    <p className="text-3xl font-bold">{students.length}</p>
                  </div>
                  <div className="rounded-lg border p-4">
                    <p className="text-muted-foreground">Present</p>
                    <p className="text-3xl font-bold text-green-600 dark:text-green-400">{presentCount}</p>
                  </div>
                  <div className="rounded-lg border p-4">
                    <p className="text-muted-foreground">Absent</p>
                    <p className="text-3xl font-bold text-red-600 dark:text-red-400">{absentCount}</p>
                  </div>
                </div>
                <div className="mt-6 rounded-lg border p-4">
                  <p className="text-muted-foreground">Attendance Rate</p>
                  <div className="mt-2 h-3 w-full rounded bg-muted">
                    <div className="h-3 rounded bg-primary" style={{ width: `${presentPct}%` }} />
                  </div>
                  <p className="mt-2 text-sm">{presentPct}% present</p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
