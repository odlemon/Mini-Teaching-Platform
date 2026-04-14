import { bootstrap } from './bootstrap'

const { app, env } = bootstrap()

app.listen(env.port, () => {
  process.stdout.write(`EduPlatform API running on port ${env.port}\n`)
})
