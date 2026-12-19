import { createPromptResponse, PromptApiError } from '../server/promptApi.js'

export const config = { maxDuration: 60 }

export default async function handler(request, response) {
  if (request.method !== 'POST') {
    return response.status(405).json({ code: 'method_not_allowed' })
  }

  try {
    const result = await createPromptResponse(request.body)
    response.setHeader('Cache-Control', 'no-store')
    return response.status(200).json(result)
  } catch (error) {
    if (error instanceof PromptApiError) {
      return response.status(error.status).json({ code: error.code })
    }
    return response.status(502).json({ code: 'provider_error' })
  }
}
