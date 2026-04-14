import { z } from 'zod'

export const createSessionSchema = z.object({
  scheduledAt: z.string().min(1),
  durationMins: z.number().int().positive().max(480).default(60)
})

export const completeSessionSchema = z.object({}).strict()
