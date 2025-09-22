import { config } from 'dotenv';
config();

import '@/ai/flows/detect-schedule-conflicts.ts';
import '@/ai/flows/auto-generate-schedule.ts';