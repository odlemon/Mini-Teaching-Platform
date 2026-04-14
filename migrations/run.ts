import fs from 'node:fs'
import path from 'node:path'
import Database from 'better-sqlite3'
import { loadEnv } from '../src/config/env'

const env = loadEnv()
const dbFile = path.resolve(env.databasePath)
fs.mkdirSync(path.dirname(dbFile), { recursive: true })
const db = new Database(dbFile)

const migrationDir = path.resolve('./migrations')
const files = fs.readdirSync(migrationDir).filter((name) => name.endsWith('.sql')).sort()

for (const file of files) {
  const sql = fs.readFileSync(path.join(migrationDir, file), 'utf-8')
  db.exec(sql)
  process.stdout.write(`applied ${file}\n`)
}

db.close()
