import { integer, real, sqliteTable, text } from 'drizzle-orm/sqlite-core'

export const usersTable = sqliteTable('users', {
  id: text('id').primaryKey(),
  email: text('email').notNull().unique(),
  passwordHash: text('password_hash').notNull(),
  firstName: text('first_name').notNull(),
  lastName: text('last_name').notNull(),
  name: text('name').notNull(),
  role: text('role').$type<'admin' | 'user'>().notNull(),
  type: text('type').$type<'student' | 'instructor' | null>(),
  createdAt: text('created_at').notNull()
})

export const coursesTable = sqliteTable('courses', {
  id: text('id').primaryKey(),
  instructorId: text('instructor_id').notNull(),
  title: text('title').notNull(),
  description: text('description').notNull(),
  price: real('price').notNull(),
  status: text('status').$type<'draft' | 'published'>().notNull(),
  createdAt: text('created_at').notNull()
})

export const sessionsTable = sqliteTable('sessions', {
  id: text('id').primaryKey(),
  courseId: text('course_id').notNull(),
  instructorId: text('instructor_id').notNull(),
  scheduledAt: text('scheduled_at').notNull(),
  durationMins: integer('duration_mins').notNull(),
  status: text('status').$type<'scheduled' | 'completed' | 'paid'>().notNull(),
  payoutRequestId: text('payout_request_id'),
  createdAt: text('created_at').notNull()
})

export const enrollmentsTable = sqliteTable('enrollments', {
  id: text('id').primaryKey(),
  studentId: text('student_id').notNull(),
  courseId: text('course_id').notNull(),
  enrolledAt: text('enrolled_at').notNull()
})

export const payoutRequestsTable = sqliteTable('payout_requests', {
  id: text('id').primaryKey(),
  instructorId: text('instructor_id').notNull(),
  amount: real('amount').notNull(),
  status: text('status').$type<'pending' | 'approved' | 'rejected'>().notNull(),
  sessionIds: text('session_ids').notNull(),
  requestedAt: text('requested_at').notNull(),
  resolvedAt: text('resolved_at')
})
