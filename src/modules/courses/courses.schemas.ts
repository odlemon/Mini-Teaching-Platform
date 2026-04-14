import { z } from 'zod'

export const createCourseSchema = z.object({
  title: z.string().min(1),
  description: z.string().min(1),
  price: z.number().min(0)
})

export const updateCourseSchema = z.object({
  title: z.string().min(1).optional(),
  description: z.string().min(1).optional(),
  price: z.number().min(0).optional()
})

export const publishCourseSchema = z.object({}).strict()

export const unpublishCourseSchema = z.object({}).strict()
