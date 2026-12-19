export async function preparePrompt({ idea, platform, answers = [] }) {
  let response
  try {
    response = await fetch('/api/prompt', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ idea, platform, answers }),
    })
  } catch {
    throw Object.assign(new Error('network_error'), { code: 'network_error' })
  }

  const data = await response.json().catch(() => ({}))
  if (response.status === 429) return { type: 'rate_limit' }
  if (!response.ok) {
    const code = data.code || (response.status === 404 ? 'api_unavailable' : 'provider_error')
    throw Object.assign(new Error(code), { code })
  }

  if (Array.isArray(data.questions) && data.questions.length > 0) {
    return { type: 'questions', questions: data.questions }
  }
  if (typeof data.prompt === 'string' && data.prompt.trim()) {
    return { type: 'success', prompt: data.prompt }
  }

  throw Object.assign(new Error('api_unavailable'), { code: 'api_unavailable' })
}
