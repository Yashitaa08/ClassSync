'use server';

/**
 * @fileOverview Automatically generates a conflict-free schedule based on defined constraints.
 *
 * - autoGenerateSchedule - A function to generate the schedule.
 * - AutoGenerateScheduleInput - The input type for the autoGenerateSchedule function.
 * - AutoGenerateScheduleOutput - The return type for the autoGenerateSchedule function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AutoGenerateScheduleInputSchema = z.object({
  teachers: z.array(z.object({
    id: z.string(),
    name: z.string(),
    availability: z.array(z.object({
      day: z.string(),
      slots: z.array(z.number()),
    })),
  })).describe('List of teachers with their availability.'),
  rooms: z.array(z.object({
    id: z.string(),
    name: z.string(),
    capacity: z.number(),
  })).describe('List of rooms with their capacity.'),
  subjects: z.array(z.object({
    id: z.string(),
    name: z.string(),
    teacherId: z.string(),
    duration: z.number().optional().default(1),
  })).describe('List of subjects with their teacher assignments and duration.'),
  sections: z.array(z.object({
    id: z.string(),
    name: z.string(),
    studentCount: z.number(),
    subjectIds: z.array(z.string()),
  })).describe('List of class sections with student counts and subject requirements.'),
  timeSlots: z.array(z.object({
    id: z.number(),
    day: z.string(),
    time: z.string(),
  })).describe('List of available time slots.'),
});

export type AutoGenerateScheduleInput = z.infer<typeof AutoGenerateScheduleInputSchema>;

const AutoGenerateScheduleOutputSchema = z.object({
  schedule: z.array(z.object({
    class: z.string().describe('The name of class.'),
    teacher: z.string().describe('The name of the assigned teacher.'),
    room: z.string().describe('The assigned room.'),
    time: z.string().describe('The assigned time slot.'),
  })).describe('The generated schedule.'),
});

export type AutoGenerateScheduleOutput = z.infer<typeof AutoGenerateScheduleOutputSchema>;

const InternalPromptInputSchema = z.object({
    teachers: z.string(),
    rooms: z.string(),
    subjects: z.string(),
    sections: z.string(),
    timeSlots: z.string(),
});

export async function autoGenerateSchedule(input: AutoGenerateScheduleInput): Promise<AutoGenerateScheduleOutput> {
  return autoGenerateScheduleFlow(input);
}

const autoGenerateSchedulePrompt = ai.definePrompt({
  name: 'autoGenerateSchedulePrompt',
  input: {schema: InternalPromptInputSchema},
  output: {schema: AutoGenerateScheduleOutputSchema},
  prompt: `You are a timetable scheduling assistant. Your task is to generate a conflict-free schedule based on the provided data.

Here is the information you have to work with:

Teachers: {{{teachers}}}
Rooms: {{{rooms}}}
Subjects: {{{subjects}}}
Sections: {{{sections}}}
Time Slots: {{{timeSlots}}}

Constraints:
*   Each section must have all required subjects scheduled.
*   No teacher can be assigned to two classes at the same time.
*   No room can be assigned to two classes at the same time.
*   The room capacity must be greater than or equal to the section student count.
*   Teachers must be available at the scheduled time (check teacher.availability).

Output a schedule that satisfies all constraints.

Ensure that the outputted JSON can be parsed by Typescript, with double quotes.

Here is an example of what the output should look like:

{
  "schedule": [
    {
      "class": "Section A",
      "teacher": "Mr. Smith",
      "room": "Room 101",
      "time": "Monday 9:00 AM"
    },
    {
      "class": "Section B",
      "teacher": "Ms. Johnson",
      "room": "Room 102",
      "time": "Tuesday 10:00 AM"
    }
  ]
}

Remember to include all the classes.
`, 
});

const autoGenerateScheduleFlow = ai.defineFlow(
  {
    name: 'autoGenerateScheduleFlow',
    inputSchema: AutoGenerateScheduleInputSchema,
    outputSchema: AutoGenerateScheduleOutputSchema,
  },
  async input => {
    const {output} = await autoGenerateSchedulePrompt({
        teachers: JSON.stringify(input.teachers),
        rooms: JSON.stringify(input.rooms),
        subjects: JSON.stringify(input.subjects),
        sections: JSON.stringify(input.sections),
        timeSlots: JSON.stringify(input.timeSlots),
    });
    return output!;
  }
);
