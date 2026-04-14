import jwt from 'jsonwebtoken'
import { UnauthorizedError } from './errors'

export interface JwtUserPayload {
  userId: string
  role: 'admin' | 'user'
  type: 'student' | 'instructor' | null
}

export function createJwtService(secret: string, expiresIn: string) {
  return {
    sign(payload: JwtUserPayload) {
      return jwt.sign(payload, secret, { expiresIn: expiresIn as jwt.SignOptions['expiresIn'] })
    },
    verify(token: string) {
      try {
        return jwt.verify(token, secret) as JwtUserPayload
      } catch {
        throw new UnauthorizedError('Invalid or expired token')
      }
    }
  }
}

export type JwtService = ReturnType<typeof createJwtService>
