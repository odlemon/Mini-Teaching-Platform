import type { DbContext } from '../../config/database'
import { createUserRepository } from './users.repository'

export function createUsersModule(db: DbContext) {
  const repository = createUserRepository(db)
  return { repository }
}
