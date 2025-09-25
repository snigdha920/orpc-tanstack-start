import { os } from '@orpc/server'
import { arch, hostname, platform } from 'node:os'

export const router = {
  ping: os.handler(async () => ({
    message: 'pong from oRPC server',
    timestamp: new Date().toISOString(),
  })),
  serverOnly: os.handler(async () => ({
    pid: process.pid,
    uptime: process.uptime(),
    host: hostname(),
    platform: platform(),
    arch: arch(),
  })),
}

export type AppRouter = typeof router
