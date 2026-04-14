import fs from 'node:fs'
import path from 'node:path'
import Database from 'better-sqlite3'
import bcrypt from 'bcrypt'
import request from 'supertest'
import { bootstrap } from '../src/bootstrap'

export function createTestContext(name: string) {
  const dbPath = path.resolve(`./data/${name}.db`)
  fs.mkdirSync(path.dirname(dbPath), { recursive: true })
  if (fs.existsSync(dbPath)) {
    fs.rmSync(dbPath)
  }
  process.env.DATABASE_PATH = dbPath
  process.env.JWT_SECRET = 'test-secret'
  process.env.JWT_EXPIRES_IN = '7d'
  process.env.LOG_LEVEL = 'error'
  const app = bootstrap().app
  runMigrations(dbPath)
  return { app, dbPath }
}

function runMigrations(dbPath: string) {
  const db = new Database(dbPath)
  const migrationDir = path.resolve('./migrations')
  const files = fs.readdirSync(migrationDir).filter((f) => f.endsWith('.sql')).sort()
  for (const file of files) {
    db.exec(fs.readFileSync(path.join(migrationDir, file), 'utf8'))
  }
  db.close()
}

export async function registerAndLogin(
  app: ReturnType<typeof bootstrap>['app'],
  payload: { firstName: string; lastName: string; email: string; password: string; type: 'student' | 'instructor' }
) {
  await request(app).post('/auth/register').send(payload)
  const login = await request(app).post('/auth/login').send({ email: payload.email, password: payload.password })
  return login.body.data.token as string
}

export async function createAdminAndLogin(app: ReturnType<typeof bootstrap>['app'], dbPath: string, email: string) {
  const db = new Database(dbPath)
  const hash = await bcrypt.hash('password', 10)
  db.prepare(
    `INSERT INTO users (id, email, password_hash, first_name, last_name, name, role, type, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).run('admin_test_id', email, hash, 'Test', 'Admin', 'Test Admin', 'admin', null, new Date().toISOString())
  db.close()
  const login = await request(app).post('/auth/login').send({ email, password: 'password' })
  return login.body.data.token as string
}
