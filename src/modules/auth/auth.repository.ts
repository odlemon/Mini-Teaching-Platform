import type { UserRepository } from '../users/users.repository'

export function createAuthRepository(userRepo: UserRepository) {
  return {
    findByEmail: userRepo.findByEmail,
    findById: userRepo.findById,
    createUser: userRepo.create
  }
}

export type AuthRepository = ReturnType<typeof createAuthRepository>
