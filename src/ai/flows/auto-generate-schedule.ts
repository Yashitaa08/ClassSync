'use client';

import { z } from 'zod';

/**
 * Deterministic, fast local scheduler using dummy data rules.
 * No external LLMs or network calls. Pure function for reliability.
 */

const AutoGenerateScheduleInputSchema = z.object({
  teachers: z
    .array(
      z.object({
        id: z.string(),
        name: z.string(),
        availability: z.array(
          z.object({ day: z.string(), slots: z.array(z.number()) })
        ),
      })
    )
    .describe('List of teachers with their availability.'),
  rooms: z
    .array(z.object({ id: z.string(), name: z.string(), capacity: z.number() }))
    .describe('List of rooms with their capacity.'),
  subjects: z
    .array(
      z.object({
        id: z.string(),
        name: z.string(),
        teacherId: z.string(),
        duration: z.number().optional().default(1),
      })
    )
    .describe('List of subjects with their teacher assignments and duration.'),
  sections: z
    .array(
      z.object({
        id: z.string(),
        name: z.string(),
        studentCount: z.number(),
        subjectIds: z.array(z.string()),
      })
    )
    .describe('List of class sections with student counts and subject requirements.'),
  timeSlots: z
    .array(
      z.object({ id: z.number(), day: z.string(), time: z.string() })
    )
    .describe('List of available time slots.'),
});

export type AutoGenerateScheduleInput = z.infer<typeof AutoGenerateScheduleInputSchema>;

const AutoGenerateScheduleOutputSchema = z.object({
  schedule: z
    .array(
      z.object({
        class: z.string().describe('The name of class.'),
        teacher: z.string().describe('The name of the assigned teacher.'),
        room: z.string().describe('The assigned room.'),
        time: z.string().describe('The assigned time slot.'),
      })
    )
    .describe('The generated schedule.'),
});

export type AutoGenerateScheduleOutput = z.infer<typeof AutoGenerateScheduleOutputSchema>;

function parseTime(t: string) {
  const [hhmm, ampm] = t.split(' ');
  const [hStr, mStr] = hhmm.split(':');
  let h = parseInt(hStr, 10);
  const m = parseInt(mStr, 10);
  if (ampm.toUpperCase() === 'PM' && h !== 12) h += 12;
  if (ampm.toUpperCase() === 'AM' && h === 12) h = 0;
  return h * 60 + m;
}

function buildDaySlotIndex(timeSlots: AutoGenerateScheduleInput['timeSlots']) {
  const byDay: Record<string, { id: number; time: string }[]> = {};
  for (const ts of timeSlots) {
    if (!byDay[ts.day]) byDay[ts.day] = [];
    byDay[ts.day].push({ id: ts.id, time: ts.time });
  }
  for (const day of Object.keys(byDay)) {
    byDay[day].sort((a, b) => parseTime(a.time) - parseTime(b.time));
  }
  return byDay;
}

export async function autoGenerateSchedule(
  input: AutoGenerateScheduleInput
): Promise<AutoGenerateScheduleOutput> {
  // Validate input once (throws if invalid)
  const cfg = AutoGenerateScheduleInputSchema.parse(input);

  const teachersById = new Map(cfg.teachers.map((t) => [t.id, t]));
  const subjectsById = new Map(cfg.subjects.map((s) => [s.id, s]));
  const roomsSorted = [...cfg.rooms].sort((a, b) => a.capacity - b.capacity);

  const daySlots = buildDaySlotIndex(cfg.timeSlots);
  const daysOrder = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];

  // Build availability lookup: teacherId -> day -> allowed 1-based slot indices
  const availability: Record<string, Record<string, Set<number>>> = {};
  for (const t of cfg.teachers) {
    availability[t.id] = {} as Record<string, Set<number>>;
    for (const a of t.availability) {
      availability[t.id][a.day] = new Set(a.slots);
    }
  }

  // Occupancy trackers
  const teacherAtTime = new Set<string>(); // `${teacherName}|${day} ${time}`
  const roomAtTime = new Set<string>(); // `${roomName}|${day} ${time}`
  const classAtTime = new Set<string>(); // `${className}|${day} ${time}`

  const scheduled: AutoGenerateScheduleOutput['schedule'] = [];

  // Helper to try place a single class session
  function tryPlace(
    section: (typeof cfg.sections)[number],
    subjectId: string
  ) {
    const subject = subjectsById.get(subjectId);
    if (!subject) return;
    const teacher = teachersById.get(subject.teacherId);
    if (!teacher) return;

    for (const day of daysOrder) {
      const slots = daySlots[day] || [];
      for (let i = 0; i < slots.length; i++) {
        const slotIndex1Based = i + 1;
        // Respect teacher availability if present for this day
        const allow = availability[teacher.id]?.[day];
        if (allow && allow.size > 0 && !allow.has(slotIndex1Based)) continue;
        const { time } = slots[i];
        const keyTime = `${day} ${time}`;
        const teacherKey = `${teacher.name}|${keyTime}`;
        const classKey = `${section.name}|${keyTime}`;
        if (teacherAtTime.has(teacherKey) || classAtTime.has(classKey)) continue;
        for (const room of roomsSorted) {
          if (room.capacity < section.studentCount) continue;
          const roomKey = `${room.name}|${keyTime}`;
          if (roomAtTime.has(roomKey)) continue;
          // Assign
          teacherAtTime.add(teacherKey);
          classAtTime.add(classKey);
          roomAtTime.add(roomKey);
          scheduled.push({
            class: section.name,
            teacher: teacher.name,
            room: room.name,
            time: keyTime,
          });
          return; // placed
        }
      }
    }

    // Fallback: place anywhere ignoring availability and capacity for demo completeness
    outer: for (const day of daysOrder) {
      const slots = daySlots[day] || [];
      for (const s of slots) {
        const keyTime = `${day} ${s.time}`;
        const teacherKey = `${teacher?.name}|${keyTime}`;
        const classKey = `${section.name}|${keyTime}`;
        if (teacherAtTime.has(teacherKey) || classAtTime.has(classKey)) continue;
        for (const room of roomsSorted) {
          const roomKey = `${room.name}|${keyTime}`;
          if (roomAtTime.has(roomKey)) continue;
          teacherAtTime.add(teacherKey);
          classAtTime.add(classKey);
          roomAtTime.add(roomKey);
          scheduled.push({
            class: section.name,
            teacher: teacher?.name || 'TBD',
            room: room.name,
            time: keyTime,
          });
          break outer;
        }
      }
    }
  }

  // For each section, schedule each required subject once
  for (const section of cfg.sections) {
    for (const sid of section.subjectIds) {
      tryPlace(section, sid);
    }
  }

  // Sort by day/time for consistency
  scheduled.sort((a, b) => {
    const [dayA, timeA] = a.time.split(' ');
    const [dayB, timeB] = b.time.split(' ');
    const dayIdx = (d: string) => daysOrder.indexOf(d);
    const cmpDay = dayIdx(dayA) - dayIdx(dayB);
    if (cmpDay !== 0) return cmpDay;
    return parseTime(timeA + ' ' + (timeA.includes('AM') || timeA.includes('PM') ? '' : '')) - parseTime(timeB + ' ' + (timeB.includes('AM') || timeB.includes('PM') ? '' : ''));
  });

  const output: AutoGenerateScheduleOutput = { schedule: scheduled };
  return AutoGenerateScheduleOutputSchema.parse(output);
}
