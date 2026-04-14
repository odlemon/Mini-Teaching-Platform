import { z } from 'zod'

export const registerSchema = z.object({
  firstName: z.string().trim().min(1).max(80),
  lastName: z.string().trim().min(1).max(80),
  email: z.string().email(),
  password: z.string().min(6),
  type: z.enum(['student', 'instructor'])
})

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1)
})
