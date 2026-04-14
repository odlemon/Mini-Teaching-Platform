import { describe, expect, it } from 'vitest'
import request from 'supertest'
import { createTestContext } from './helpers'

describe('auth', () => {
  it('registers, logs in and reads profile', async () => {
    const { app } = createTestContext('auth-test')
    const register = await request(app).post('/auth/register').send({
      firstName: 'Test',
      lastName: 'Student',
      email: 'student@test.local',
      password: 'password',
      type: 'student'
    })
    expect(register.status).toBe(201)
    expect(register.body.success).toBe(true)

    const login = await request(app).post('/auth/login').send({
      email: 'student@test.local',
      password: 'password'
    })
    expect(login.status).toBe(200)
    const token = login.body.data.token

    const me = await request(app).get('/auth/me').set('Authorization', `Bearer ${token}`)
    expect(me.status).toBe(200)
    expect(me.body.data.email).toBe('student@test.local')
    expect(me.body.data.firstName).toBe('Test')
    expect(me.body.data.lastName).toBe('Student')
    expect(me.body.data.displayName).toBe('Test Student')
  })
})
