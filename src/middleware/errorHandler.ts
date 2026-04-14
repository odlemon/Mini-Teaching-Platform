import type { ErrorRequestHandler } from 'express'
import { AppError } from '../lib/errors'
import { failure } from '../lib/response'
import type { Logger } from '../lib/logger'

export type ErrorHandlerOptions = {
  /** When false (default in production), unknown errors return a generic message. */
  exposeUnexpectedErrors?: boolean
}

export function createErrorHandler(logger: Logger, options: ErrorHandlerOptions = {}): ErrorRequestHandler {
  const expose = options.exposeUnexpectedErrors ?? process.env.NODE_ENV !== 'production'

  return (error, _req, res, _next) => {
    if (error instanceof AppError) {
      logger.error('error.app', { code: error.code, message: error.message })
      res.status(error.statusCode).json(failure(error.code, error.message))
      return
    }

    logger.error('error.unknown', { message: 'Unexpected error', error })

    const publicMessage = 'Internal server error'
    const devMessage =
      error instanceof Error ? error.message : typeof error === 'string' ? error : publicMessage
    const message = expose && devMessage !== '' ? devMessage : publicMessage

    const details =
      expose && error instanceof Error && error.stack
        ? { name: error.name, stack: error.stack }
        : undefined

    res.status(500).json(failure('INTERNAL_ERROR', message, details))
  }
}
