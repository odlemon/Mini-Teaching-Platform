import { describe, expect, it } from 'vitest'
import request from 'supertest'
import { createAdminAndLogin, createTestContext, registerAndLogin } from './helpers'

describe('payouts', () => {
  it('creates and approves payout requests', async () => {
    const { app, dbPath } = createTestContext('payouts-test')
    const adminToken = await createAdminAndLogin(app, dbPath, 'admin@test.local')
    const instructorToken = await registerAndLogin(app, {
      firstName: 'Payout',
      lastName: 'Instructor',
      email: 'instructor4@test.local',
      password: 'password',
      type: 'instructor'
    })
    const studentToken = await registerAndLogin(app, {
      firstName: 'Payout',
      lastName: 'Student',
      email: 'student4@test.local',
      password: 'password',
      type: 'student'
    })

    const course = await request(app)
      .post('/courses')
      .set('Authorization', `Bearer ${instructorToken}`)
      .send({ title: 'Payout', description: 'Payout course', price: 40 })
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
    await request(app)
      .post(`/sessions/${session.body.data.id}/complete`)
      .set('Authorization', `Bearer ${instructorToken}`)

    const createReq = await request(app)
      .post('/payouts/requests')
      .set('Authorization', `Bearer ${instructorToken}`)
    expect(createReq.status).toBe(201)

    const approve = await request(app)
      .post(`/payouts/requests/${createReq.body.data.id}/approve`)
      .set('Authorization', `Bearer ${adminToken}`)
    expect(approve.status).toBe(200)
    expect(approve.body.data.status).toBe('approved')
  })
})
