import type { DbContext } from '../../config/database'
import type { Logger } from '../../lib/logger'
import { createPayoutController } from './payouts.controller'
import { createPayoutRepository } from './payouts.repository'
import { createPayoutService } from './payouts.service'

export function createPayoutsModule(db: DbContext, logger: Logger) {
  const repository = createPayoutRepository(db)
  const service = createPayoutService(repository, logger)
  const controller = createPayoutController(service)
  return { repository, service, controller }
}
