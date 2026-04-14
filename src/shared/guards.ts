import { ConflictError, ForbiddenError, NotFoundError } from '../lib/errors'

export function ensureFound<T>(value: T | undefined | null, message: string): T {
  if (!value) {
    throw new NotFoundError(message)
  }
  return value
}

export function ensureOwner(actualOwnerId: string, requestingUserId: string, message: string) {
  if (actualOwnerId !== requestingUserId) {
    throw new ForbiddenError(message)
  }
}

export function ensureStatus<T extends string>(actual: T, expected: T, message: string) {
  if (actual !== expected) {
    throw new ConflictError(message)
  }
}
