import { eq } from 'drizzle-orm'
import type { DbContext } from '../../config/database'
import { usersTable } from '../../config/schema'
import { createId } from '../../shared/id'
import { displayName } from '../../shared/personName'
import { nowIso } from '../../shared/time'
import type { CreateUserInput, User } from './users.types'

export function createUserRepository(db: DbContext) {
  return {
    findById(id: string): User | undefined {
      return db.orm
        .select({
          id: usersTable.id,
          email: usersTable.email,
          passwordHash: usersTable.passwordHash,
          firstName: usersTable.firstName,
          lastName: usersTable.lastName,
          role: usersTable.role,
          type: usersTable.type,
          createdAt: usersTable.createdAt
        })
        .from(usersTable)
        .where(eq(usersTable.id, id))
        .get()
    },
    findByEmail(email: string): User | undefined {
      return db.orm
        .select({
          id: usersTable.id,
          email: usersTable.email,
          passwordHash: usersTable.passwordHash,
          firstName: usersTable.firstName,
          lastName: usersTable.lastName,
          role: usersTable.role,
          type: usersTable.type,
          createdAt: usersTable.createdAt
        })
        .from(usersTable)
        .where(eq(usersTable.email, email))
        .get()
    },
    create(data: CreateUserInput): User {
      const row: User = {
        id: createId(),
        email: data.email,
        passwordHash: data.passwordHash,
        firstName: data.firstName,
        lastName: data.lastName,
        role: data.role,
        type: data.type,
        createdAt: nowIso()
      }
      const name = displayName(row.firstName, row.lastName)
      db.orm.insert(usersTable).values({
        id: row.id,
        email: row.email,
        passwordHash: row.passwordHash,
        firstName: row.firstName,
        lastName: row.lastName,
        name,
        role: row.role,
        type: row.type,
        createdAt: row.createdAt
      }).run()
      return row
    }
  }
}

export type UserRepository = ReturnType<typeof createUserRepository>
