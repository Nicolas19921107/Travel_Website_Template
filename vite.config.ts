import { Readable } from 'node:stream'
import { defineConfig } from 'vitest/config'
import { loadEnv, type Plugin, type PreviewServer } from 'vite'
import vue from '@vitejs/plugin-vue'
import { importTrip } from './api/import-trip'
import { handleMcp } from './api/mcp'

function localApi(key?: string): Plugin {
  const install = (server: Pick<PreviewServer, 'middlewares'>) => {
    const endpoints = {
      '/api/import-trip': (request: Request) => importTrip(request, key),
      '/api/mcp': handleMcp,
    }
    for (const [path, handler] of Object.entries(endpoints)) {
      server.middlewares.use(path, async (incoming, outgoing) => {
        const method = incoming.method ?? 'GET'
        const headers = new Headers()
        for (const [name, value] of Object.entries(incoming.headers)) {
          if (value !== undefined)
            headers.set(name, Array.isArray(value) ? value.join(', ') : value)
        }
        const options: RequestInit & { duplex: 'half' } = {
          method,
          headers,
          duplex: 'half',
          body:
            method === 'POST' ? (Readable.toWeb(incoming) as unknown as ReadableStream) : undefined,
        }
        const result = await handler(
          new Request(`http://${incoming.headers.host ?? 'localhost'}${path}`, options),
        )
        outgoing.writeHead(result.status, Object.fromEntries(result.headers))
        outgoing.end(await result.text())
      })
    }
  }
  return { name: 'local-travel-api', configureServer: install, configurePreviewServer: install }
}

export default defineConfig(({ mode }) => ({
  plugins: [vue(), localApi(loadEnv(mode, process.cwd(), 'GEMINI_').GEMINI_API_KEY)],
  test: { environment: 'jsdom', include: ['tests/**/*.test.ts'] },
}))
