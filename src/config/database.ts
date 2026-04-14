import fs from 'node:fs'
import path from 'node:path'
import Database from 'better-sqlite3'
import { drizzle } from 'drizzle-orm/better-sqlite3'
import * as schema from './schema'

export function createDatabase(databasePath: string) {
  const resolved = path.resolve(databasePath)
  fs.mkdirSync(path.dirname(resolved), { recursive: true })
  const client = new Database(resolved)
  client.pragma('journal_mode = WAL')
  const orm = drizzle(client, { schema })
  return { client, orm }
}

export type DbContext = ReturnType<typeof createDatabase>
