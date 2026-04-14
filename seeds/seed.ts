import Database from 'better-sqlite3'
import bcrypt from 'bcrypt'
import path from 'node:path'
import { loadEnv } from '../src/config/env'
import { displayName } from '../src/shared/personName'

async function seed() {
  const env = loadEnv()
  const db = new Database(path.resolve(env.databasePath))
  const passwordHash = await bcrypt.hash('password', 10)
  db.exec('DELETE FROM enrollments; DELETE FROM sessions; DELETE FROM courses; DELETE FROM payout_requests; DELETE FROM users;')

  const users = [
    { id: 'u_admin', email: 'admin@edu.local', firstName: 'System', lastName: 'Admin', role: 'admin', type: null },
    { id: 'u_i1', email: 'instructor1@edu.local', firstName: 'Alex', lastName: 'Instructor', role: 'user', type: 'instructor' },
    { id: 'u_i2', email: 'instructor2@edu.local', firstName: 'Blake', lastName: 'Instructor', role: 'user', type: 'instructor' },
    { id: 'u_s1', email: 'student1@edu.local', firstName: 'Casey', lastName: 'Student', role: 'user', type: 'student' },
    { id: 'u_s2', email: 'student2@edu.local', firstName: 'Dana', lastName: 'Student', role: 'user', type: 'student' },
    { id: 'u_s3', email: 'student3@edu.local', firstName: 'Eden', lastName: 'Student', role: 'user', type: 'student' }
  ]

  for (const user of users) {
    const fullName = displayName(user.firstName, user.lastName)
    db.prepare(
      `INSERT INTO users (id, email, password_hash, first_name, last_name, name, role, type, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(
      user.id,
      user.email,
      passwordHash,
      user.firstName,
      user.lastName,
      fullName,
      user.role,
      user.type,
      new Date().toISOString()
    )
  }

  db.prepare(
    `INSERT INTO courses (id, instructor_id, title, description, price, status, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?), (?, ?, ?, ?, ?, ?, ?), (?, ?, ?, ?, ?, ?, ?)`
  ).run(
    'c_ts', 'u_i1', 'Intro to TypeScript', 'TypeScript fundamentals', 50, 'published', new Date().toISOString(),
    'c_vue', 'u_i1', 'Advanced Vue', 'Vue advanced topics', 75, 'published', new Date().toISOString(),
    'c_node', 'u_i2', 'Node Patterns', 'Node architecture patterns', 60, 'draft', new Date().toISOString()
  )

  db.prepare(
    `INSERT INTO payout_requests (id, instructor_id, amount, status, session_ids, requested_at, resolved_at)
     VALUES (?, ?, ?, ?, ?, ?, ?)`
  ).run('p_1', 'u_i1', 100, 'pending', JSON.stringify(['s_a', 's_b']), new Date().toISOString(), null)

  db.prepare(
    `INSERT INTO sessions (id, course_id, instructor_id, scheduled_at, duration_mins, status, payout_request_id, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?), (?, ?, ?, ?, ?, ?, ?, ?), (?, ?, ?, ?, ?, ?, ?, ?), (?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    's_a', 'c_ts', 'u_i1', new Date().toISOString(), 60, 'completed', 'p_1', new Date().toISOString(),
    's_b', 'c_ts', 'u_i1', new Date().toISOString(), 60, 'completed', 'p_1', new Date().toISOString(),
    's_c', 'c_vue', 'u_i1', new Date().toISOString(), 60, 'scheduled', null, new Date().toISOString(),
    's_d', 'c_node', 'u_i2', new Date().toISOString(), 60, 'scheduled', null, new Date().toISOString()
  )

  db.prepare(
    `INSERT INTO enrollments (id, student_id, course_id, enrolled_at)
     VALUES (?, ?, ?, ?), (?, ?, ?, ?)`
  ).run(
    'e_1', 'u_s1', 'c_ts', new Date().toISOString(),
    'e_2', 'u_s2', 'c_vue', new Date().toISOString()
  )

  db.close()
  process.stdout.write('seed complete\n')
}

seed()
