import { createDatabase } from './config/database'
import { loadEnv } from './config/env'
import { createApp } from './app'
import { createJwtService } from './lib/jwt'
import { createLogger } from './lib/logger'
import { createMiddlewareFactory } from './middleware/middlewareFactory'
import { createErrorHandler } from './middleware/errorHandler'
import { createUsersModule } from './modules/users/users.factory'
import { createAuthModule } from './modules/auth/auth.factory'
import { createAuthRouter } from './modules/auth/auth.routes'
import { createCoursesModule } from './modules/courses/courses.factory'
import { createSessionsModule } from './modules/sessions/sessions.factory'
import { createCourseRouter, createMeCoursesRouter } from './modules/courses/courses.routes'
import { createCourseSessionRouter, createSessionRouter } from './modules/sessions/sessions.routes'
import { createEnrollmentsModule } from './modules/enrollments/enrollments.factory'
import { createEnrollmentRouter } from './modules/enrollments/enrollments.routes'
import { createPayoutsModule } from './modules/payouts/payouts.factory'
import { createPayoutRouter } from './modules/payouts/payouts.routes'

export function bootstrap() {
  const env = loadEnv()
  const logger = createLogger(env.logLevel)
  const db = createDatabase(env.databasePath)
  const app = createApp()
  const jwtService = createJwtService(env.jwtSecret, env.jwtExpiresIn)
  const middleware = createMiddlewareFactory(jwtService)

  const usersModule = createUsersModule(db)
  const authModule = createAuthModule(usersModule.repository, jwtService, logger)
  const coursesModule = createCoursesModule(db)
  const enrollmentsModule = createEnrollmentsModule(db, coursesModule.repository)
  const sessionsModule = createSessionsModule(db, coursesModule.repository, enrollmentsModule.repository)
  const payoutsModule = createPayoutsModule(db, logger)

  app.use('/auth', createAuthRouter(authModule.controller, middleware))
  app.use('/me', createMeCoursesRouter(coursesModule.controller, middleware))
  app.use('/courses', createCourseRouter(coursesModule.controller, middleware))
  app.use('/courses/:courseId/sessions', createCourseSessionRouter(sessionsModule.controller, middleware))
  app.use('/sessions', createSessionRouter(sessionsModule.controller, middleware))
  app.use(createEnrollmentRouter(enrollmentsModule.controller, middleware))
  app.use('/payouts', createPayoutRouter(payoutsModule.controller, middleware))
  app.use(createErrorHandler(logger, { exposeUnexpectedErrors: env.nodeEnv !== 'production' }))

  return { app, env, db }
}
