import dotenv from 'dotenv'

dotenv.config()

export type AppConfig = {
  port: number
  corsOrigin: string
  publicBaseUrl: string
}

export function loadConfig(): AppConfig {
  return {
    port: Number.parseInt(process.env.PORT ?? '8787', 10),
    corsOrigin: process.env.CORS_ORIGIN ?? 'http://127.0.0.1:5173',
    publicBaseUrl: process.env.PUBLIC_BASE_URL ?? 'http://127.0.0.1:5173',
  }
}
