import { describe, expect, it } from 'vitest'
import request from 'supertest'
import { createTestContext, registerAndLogin } from './helpers'

describe('enrollments', () => {
  it('enrolls student and blocks duplicate enrollment', async () => {
    const { app } = createTestContext('enrollments-test')
    const instructorToken = await registerAndLogin(app, {
      firstName: 'Enroll',
      lastName: 'Instructor',
      email: 'instructor3@test.local',
      password: 'password',
      type: 'instructor'
    })
    const studentToken = await registerAndLogin(app, {
      firstName: 'Enroll',
      lastName: 'Student',
      email: 'student3@test.local',
      password: 'password',
      type: 'student'
    })

    const course = await request(app)
      .post('/courses')
      .set('Authorization', `Bearer ${instructorToken}`)
      .send({ title: 'Enroll', description: 'Enroll course', price: 20 })

    await request(app)
      .post(`/courses/${course.body.data.id}/publish`)
      .set('Authorization', `Bearer ${instructorToken}`)

    const first = await request(app)
      .post(`/courses/${course.body.data.id}/enroll`)
      .set('Authorization', `Bearer ${studentToken}`)
    expect(first.status).toBe(201)

    const duplicate = await request(app)
      .post(`/courses/${course.body.data.id}/enroll`)
      .set('Authorization', `Bearer ${studentToken}`)
    expect(duplicate.status).toBe(409)
  })
})
