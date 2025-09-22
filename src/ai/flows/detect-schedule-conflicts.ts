'use client';

import { z } from 'zod';

const DetectScheduleConflictsInputSchema = z.object({
  scheduleData: z
    .string()
    .describe('The schedule data in JSON format, including classes, teachers, rooms, and timeslots.'),
});

export type DetectScheduleConflictsInput = z.infer<typeof DetectScheduleConflictsInputSchema>;

const ConflictSchema = z.object({
  type: z.string().describe('The type of conflict (e.g., double-booking, unavailability).'),
  details: z.string().describe('A detailed description of the conflict.'),
  affectedEntities: z
    .array(z.string())
    .describe('List of entities affected by the conflict (e.g., teacher, room, class).'),
});

const DetectScheduleConflictsOutputSchema = z.object({
  conflicts: z.array(ConflictSchema).describe('An array of detected scheduling conflicts.'),
});

export type DetectScheduleConflictsOutput = z.infer<typeof DetectScheduleConflictsOutputSchema>;

export async function detectScheduleConflicts(
  input: DetectScheduleConflictsInput
): Promise<DetectScheduleConflictsOutput> {
  const { scheduleData } = DetectScheduleConflictsInputSchema.parse(input);

  let parsed: { schedule: { class: string; teacher: string; room: string; time: string }[] };
  try {
    parsed = JSON.parse(scheduleData);
  } catch {
    return { conflicts: [{ type: 'invalid_json', details: 'Provided scheduleData is not valid JSON.', affectedEntities: [] }] };
  }

  const conflicts: Array<z.infer<typeof ConflictSchema>> = [];

  const byTeacherTime = new Map<string, { class: string; room: string }[]>();
  const byRoomTime = new Map<string, { class: string; teacher: string }[]>();
  const byClassTime = new Map<string, { teacher: string; room: string }[]>();

  for (const item of parsed.schedule || []) {
    const keyT = `${item.teacher}|${item.time}`;
    const keyR = `${item.room}|${item.time}`;
    const keyC = `${item.class}|${item.time}`;
    if (!byTeacherTime.has(keyT)) byTeacherTime.set(keyT, []);
    if (!byRoomTime.has(keyR)) byRoomTime.set(keyR, []);
    if (!byClassTime.has(keyC)) byClassTime.set(keyC, []);
    byTeacherTime.get(keyT)!.push({ class: item.class, room: item.room });
    byRoomTime.get(keyR)!.push({ class: item.class, teacher: item.teacher });
    byClassTime.get(keyC)!.push({ teacher: item.teacher, room: item.room });
  }

  for (const [key, arr] of byTeacherTime) {
    if (arr.length > 1) {
      const [teacher, time] = key.split('|');
      conflicts.push({
        type: 'teacher_double_booking',
        details: `${teacher} is assigned to multiple classes at ${time}.`,
        affectedEntities: arr.map((a) => `${teacher} -> ${a.class} (${time})`),
      });
    }
  }

  for (const [key, arr] of byRoomTime) {
    if (arr.length > 1) {
      const [room, time] = key.split('|');
      conflicts.push({
        type: 'room_double_booking',
        details: `${room} has multiple classes scheduled at ${time}.`,
        affectedEntities: arr.map((a) => `${room} -> ${a.class} (${time})`),
      });
    }
  }

  for (const [key, arr] of byClassTime) {
    if (arr.length > 1) {
      const [klass, time] = key.split('|');
      conflicts.push({
        type: 'class_overlap',
        details: `${klass} has overlapping classes at ${time}.`,
        affectedEntities: arr.map((a) => `${klass} with ${a.teacher} in ${a.room} (${time})`),
      });
    }
  }

  return DetectScheduleConflictsOutputSchema.parse({ conflicts });
}
