import winston from 'winston'

export function createLogger(level = 'info') {
  return winston.createLogger({
    level,
    format: winston.format.json(),
    transports: [new winston.transports.Console()]
  })
}

export type Logger = ReturnType<typeof createLogger>
