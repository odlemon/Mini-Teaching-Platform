export type CourseStatus = 'draft' | 'published'

export interface Course {
  id: string
  instructorId: string
  instructorName?: string
  title: string
  description: string
  price: number
  status: CourseStatus
  createdAt: string
}
