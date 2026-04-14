import bcrypt from 'bcrypt'
import { ConflictError, UnauthorizedError } from '../../lib/errors'
import type { JwtService } from '../../lib/jwt'
import type { Logger } from '../../lib/logger'
import { displayName } from '../../shared/personName'
import type { AuthRepository } from './auth.repository'

export function createAuthService(authRepo: AuthRepository, jwtService: JwtService, logger: Logger) {
  return {
    async register(input: {
      firstName: string
      lastName: string
      email: string
      password: string
      type: 'student' | 'instructor'
    }) {
      const existing = authRepo.findByEmail(input.email)
      if (existing) {
        throw new ConflictError('Email already exists')
      }
      const passwordHash = await bcrypt.hash(input.password, 10)
      const firstName = input.firstName.trim()
      const lastName = input.lastName.trim()
      const user = authRepo.createUser({
        email: input.email,
        passwordHash,
        firstName,
        lastName,
        role: 'user',
        type: input.type
      })
      logger.info('auth.register', {
        userId: user.id,
        email: user.email,
        displayName: displayName(user.firstName, user.lastName)
      })
      const token = jwtService.sign({ userId: user.id, role: user.role, type: user.type })
      return { user: sanitizeUser(user), token }
    },
    async login(input: { email: string; password: string }) {
      const user = authRepo.findByEmail(input.email)
      if (!user) {
        logger.info('auth.login.failure', { email: input.email })
        throw new UnauthorizedError('Invalid credentials')
      }
      const valid = await bcrypt.compare(input.password, user.passwordHash)
      if (!valid) {
        logger.info('auth.login.failure', { email: input.email })
        throw new UnauthorizedError('Invalid credentials')
      }
      logger.info('auth.login.success', { userId: user.id })
      const token = jwtService.sign({ userId: user.id, role: user.role, type: user.type })
      return { user: sanitizeUser(user), token }
    },
    me(userId: string) {
      const user = authRepo.findById(userId)
      if (!user) {
        throw new UnauthorizedError('Invalid user')
      }
      return sanitizeUser(user)
    }
  }
}

function sanitizeUser(user: {
  id: string
  email: string
  firstName: string
  lastName: string
  role: 'admin' | 'user'
  type: 'student' | 'instructor' | null
  createdAt: string
}) {
  return {
    id: user.id,
    email: user.email,
    firstName: user.firstName,
    lastName: user.lastName,
    displayName: displayName(user.firstName, user.lastName),
    role: user.role,
    type: user.type,
    createdAt: user.createdAt
  }
}

export type AuthService = ReturnType<typeof createAuthService>
