import type { JwtService } from '../../lib/jwt'
import type { Logger } from '../../lib/logger'
import type { UserRepository } from '../users/users.repository'
import { createAuthController } from './auth.controller'
import { createAuthRepository } from './auth.repository'
import { createAuthService } from './auth.service'

export function createAuthModule(userRepo: UserRepository, jwtService: JwtService, logger: Logger) {
  const repository = createAuthRepository(userRepo)
  const service = createAuthService(repository, jwtService, logger)
  const controller = createAuthController(service)
  return { repository, service, controller }
}
