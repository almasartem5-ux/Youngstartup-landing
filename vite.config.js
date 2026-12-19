import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { createPromptResponse, PromptApiError } from './server/promptApi.js'

export default defineConfig({
  plugins: [react(), vitePromptApi()],
})

function vitePromptApi() {
  return {
    name: 'young-startup-prompt-api',
    configureServer(server) {
      server.middlewares.use(async (request, response, next) => {
        const pathname = (request.url || '').split('?')[0]
        if (pathname !== '/api/prompt') return next()
        if (request.method !== 'POST') return sendJson(response, 405, { code: 'method_not_allowed' })

        try {
          const body = await readJson(request)
          const result = await createPromptResponse(body)
          return sendJson(response, 200, result)
        } catch (error) {
          if (error.message === 'body_too_large') return sendJson(response, 413, { code: 'request_too_large' })
          if (error instanceof PromptApiError) return sendJson(response, error.status, { code: error.code })
          return sendJson(response, 502, { code: 'provider_error' })
        }
      })
    },
  }
}

function sendJson(response, status, payload) {
  response.statusCode = status
  response.setHeader('Content-Type', 'application/json; charset=utf-8')
  response.setHeader('Cache-Control', 'no-store')
  response.end(JSON.stringify(payload))
}

function readJson(request) {
  return new Promise((resolve, reject) => {
    let raw = ''
    let tooLarge = false
    request.on('data', (chunk) => {
      if (tooLarge) return
      raw += chunk.toString()
      if (raw.length > 24_000) {
        tooLarge = true
        raw = ''
      }
    })
    request.on('end', () => {
      if (tooLarge) return reject(new Error('body_too_large'))
      try {
        resolve(JSON.parse(raw || '{}'))
      } catch {
        reject(new Error('invalid_json'))
      }
    })
    request.on('error', reject)
  })
}
