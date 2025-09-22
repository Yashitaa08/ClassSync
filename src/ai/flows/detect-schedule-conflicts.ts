// src/ai/flows/detect-schedule-conflicts.ts
'use server';

/**
 * @fileOverview This file defines a Genkit flow for detecting scheduling conflicts.
 *
 * It identifies conflicts such as double-booked rooms or unavailable teachers.
 * The flow takes schedule data as input and returns a list of detected conflicts.
 *
 * @file        detect-schedule-conflicts.ts
 * @exports   detectScheduleConflicts - Function to detect scheduling conflicts.
 * @exports   DetectScheduleConflictsInput - Input type for the detectScheduleConflicts function.
 * @exports   DetectScheduleConflictsOutput - Output type for the detectScheduleConflicts function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const DetectScheduleConflictsInputSchema = z.object({
  scheduleData: z
    .string()
    .describe('The schedule data in JSON format, including classes, teachers, rooms, and timeslots.'),
});

export type DetectScheduleConflictsInput = z.infer<
  typeof DetectScheduleConflictsInputSchema
>;

const ConflictSchema = z.object({
  type: z.string().describe('The type of conflict (e.g., double-booking, unavailability).'),
  details: z.string().describe('A detailed description of the conflict.'),
  affectedEntities: z
    .array(z.string())
    .describe('List of entities affected by the conflict (e.g., teacher ID, room ID, class ID).'),
});

const DetectScheduleConflictsOutputSchema = z.object({
  conflicts: z
    .array(ConflictSchema)
    .describe('An array of detected scheduling conflicts.'),
});

export type DetectScheduleConflictsOutput = z.infer<
  typeof DetectScheduleConflictsOutputSchema
>;

export async function detectScheduleConflicts(
  input: DetectScheduleConflictsInput
): Promise<DetectScheduleConflictsOutput> {
  return detectScheduleConflictsFlow(input);
}

const detectScheduleConflictsPrompt = ai.definePrompt({
  name: 'detectScheduleConflictsPrompt',
  input: {schema: DetectScheduleConflictsInputSchema},
  output: {schema: DetectScheduleConflictsOutputSchema},
  prompt: `You are an expert scheduling assistant. Your job is to analyze the provided schedule data and identify any conflicts, such as double-booked rooms or unavailable teachers.

  Here's the schedule data in JSON format:
  {{scheduleData}}

  Identify any and all conflicts in the schedule data, and return an array of conflict objects.
  Each conflict object should include the type of conflict, a detailed description, and a list of affected entities (e.g., teacher ID, room ID, class ID).
`,
});

const detectScheduleConflictsFlow = ai.defineFlow(
  {
    name: 'detectScheduleConflictsFlow',
    inputSchema: DetectScheduleConflictsInputSchema,
    outputSchema: DetectScheduleConflictsOutputSchema,
  },
  async input => {
    const {output} = await detectScheduleConflictsPrompt(input);
    return output!;
  }
);
