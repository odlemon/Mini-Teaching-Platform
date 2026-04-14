import dotenv from 'dotenv'

dotenv.config()

export interface EnvConfig {
  port: number
  databasePath: string
  jwtSecret: string
  jwtExpiresIn: string
  nodeEnv: string
  logLevel: string
}

export function loadEnv(): EnvConfig {
  return {
    port: Number(process.env.PORT ?? 3000),
    databasePath: process.env.DATABASE_PATH ?? './data/eduplatform.db',
    jwtSecret: process.env.JWT_SECRET ?? 'local-dev-secret-change-in-prod',
    jwtExpiresIn: process.env.JWT_EXPIRES_IN ?? '7d',
    nodeEnv: process.env.NODE_ENV ?? 'development',
    logLevel: process.env.LOG_LEVEL ?? 'info'
  }
}
