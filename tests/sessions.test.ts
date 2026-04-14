import { describe, expect, it } from 'vitest'
import request from 'supertest'
import { createTestContext, registerAndLogin } from './helpers'

describe('sessions', () => {
  it('rejects scheduling a session when no students are enrolled', async () => {
    const { app } = createTestContext('sessions-no-enroll-test')
    const instructorToken = await registerAndLogin(app, {
      firstName: 'No',
      lastName: 'Students',
      email: 'instructor-no-enroll@test.local',
      password: 'password',
      type: 'instructor'
    })

    const course = await request(app)
      .post('/courses')
      .set('Authorization', `Bearer ${instructorToken}`)
      .send({ title: 'Empty', description: 'No enrollments', price: 30 })
    expect(course.status).toBe(201)

    const session = await request(app)
      .post(`/courses/${course.body.data.id}/sessions`)
      .set('Authorization', `Bearer ${instructorToken}`)
      .send({ scheduledAt: new Date().toISOString(), durationMins: 60 })
    expect(session.status).toBe(409)
    expect(session.body.error.code).toBe('CONFLICT')
  })

  it('creates and completes a session only after at least one student has enrolled', async () => {
    const { app } = createTestContext('sessions-test')
    const instructorToken = await registerAndLogin(app, {
      firstName: 'Session',
      lastName: 'Instructor',
      email: 'instructor2@test.local',
      password: 'password',
      type: 'instructor'
    })
    const studentToken = await registerAndLogin(app, {
      firstName: 'Session',
      lastName: 'Student',
      email: 'student2@test.local',
      password: 'password',
      type: 'student'
    })

    const course = await request(app)
      .post('/courses')
      .set('Authorization', `Bearer ${instructorToken}`)
      .send({ title: 'TS', description: 'TS course', price: 30 })
    expect(course.status).toBe(201)

    await request(app)
      .post(`/courses/${course.body.data.id}/publish`)
      .set('Authorization', `Bearer ${instructorToken}`)

    await request(app)
      .post(`/courses/${course.body.data.id}/enroll`)
      .set('Authorization', `Bearer ${studentToken}`)

    const session = await request(app)
      .post(`/courses/${course.body.data.id}/sessions`)
      .set('Authorization', `Bearer ${instructorToken}`)
      .send({ scheduledAt: new Date().toISOString(), durationMins: 60 })
    expect(session.status).toBe(201)

    const complete = await request(app)
      .post(`/sessions/${session.body.data.id}/complete`)
      .set('Authorization', `Bearer ${instructorToken}`)
    expect(complete.status).toBe(200)
    expect(complete.body.data.status).toBe('completed')
  })
})
