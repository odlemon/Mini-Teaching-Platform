import { describe, expect, it } from 'vitest'
import request from 'supertest'
import { createTestContext, registerAndLogin } from './helpers'

describe('courses', () => {
  it('creates, publishes and lists courses', async () => {
    const { app } = createTestContext('courses-test')
    const instructorToken = await registerAndLogin(app, {
      firstName: 'Course',
      lastName: 'Instructor',
      email: 'instructor@test.local',
      password: 'password',
      type: 'instructor'
    })

    const created = await request(app)
      .post('/courses')
      .set('Authorization', `Bearer ${instructorToken}`)
      .send({ title: 'Intro', description: 'Course', price: 50 })
    expect(created.status).toBe(201)

    const publish = await request(app)
      .post(`/courses/${created.body.data.id}/publish`)
      .set('Authorization', `Bearer ${instructorToken}`)
    expect(publish.status).toBe(200)

    const list = await request(app).get('/courses')
    expect(list.status).toBe(200)
    expect(list.body.data.length).toBe(1)
    expect(list.body.data[0].instructorName).toBe('Course Instructor')
  })

  it('lists all of an instructor courses at GET /me/courses', async () => {
    const { app } = createTestContext('courses-mine-test')
    const instructorToken = await registerAndLogin(app, {
      firstName: 'Mine',
      lastName: 'Instructor',
      email: 'mine.inst@test.local',
      password: 'password',
      type: 'instructor'
    })

    const draft = await request(app)
      .post('/courses')
      .set('Authorization', `Bearer ${instructorToken}`)
      .send({ title: 'Draft only', description: 'D', price: 10 })
    expect(draft.status).toBe(201)

    const toPublish = await request(app)
      .post('/courses')
      .set('Authorization', `Bearer ${instructorToken}`)
      .send({ title: 'Published one', description: 'P', price: 20 })
    expect(toPublish.status).toBe(201)
    await request(app)
      .post(`/courses/${toPublish.body.data.id}/publish`)
      .set('Authorization', `Bearer ${instructorToken}`)

    const mine = await request(app).get('/me/courses').set('Authorization', `Bearer ${instructorToken}`)
    expect(mine.status).toBe(200)
    expect(mine.body.data.length).toBe(2)
    const statuses = mine.body.data.map((c: { status: string }) => c.status).sort()
    expect(statuses).toEqual(['draft', 'published'])

    const studentToken = await registerAndLogin(app, {
      firstName: 'Stu',
      lastName: 'Dent',
      email: 'student.mine@test.local',
      password: 'password',
      type: 'student'
    })
    const forbidden = await request(app).get('/me/courses').set('Authorization', `Bearer ${studentToken}`)
    expect(forbidden.status).toBe(403)
  })

  it('unpublishes a course with POST /courses/:id/unpublish', async () => {
    const { app } = createTestContext('courses-unpublish-test')
    const instructorToken = await registerAndLogin(app, {
      firstName: 'Un',
      lastName: 'Publish',
      email: 'unpub.inst@test.local',
      password: 'password',
      type: 'instructor'
    })

    const created = await request(app)
      .post('/courses')
      .set('Authorization', `Bearer ${instructorToken}`)
      .send({ title: 'Will hide', description: 'X', price: 1 })
    expect(created.status).toBe(201)
    const id = created.body.data.id as string

    await request(app).post(`/courses/${id}/publish`).set('Authorization', `Bearer ${instructorToken}`)
    expect((await request(app).get('/courses')).body.data.length).toBe(1)

    const unpub = await request(app)
      .post(`/courses/${id}/unpublish`)
      .set('Authorization', `Bearer ${instructorToken}`)
    expect(unpub.status).toBe(200)
    expect(unpub.body.data.status).toBe('draft')

    expect((await request(app).get('/courses')).body.data.length).toBe(0)

    const again = await request(app)
      .post(`/courses/${id}/unpublish`)
      .set('Authorization', `Bearer ${instructorToken}`)
    expect(again.status).toBe(403)
  })
})
