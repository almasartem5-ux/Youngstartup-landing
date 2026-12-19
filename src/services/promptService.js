export async function preparePrompt({ idea, platform, answers = [] }) {
  const response = await fetch('/api/prompt', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ idea, platform, answers }),
  })

  const data = await response.json().catch(() => ({}))
  if (response.status === 429) return { type: 'rate_limit' }
  if (!response.ok) throw new Error(data.code || 'prompt_request_failed')

  if (Array.isArray(data.questions) && data.questions.length > 0) {
    return { type: 'questions', questions: data.questions }
  }
  if (typeof data.prompt === 'string' && data.prompt.trim()) {
    return { type: 'success', prompt: data.prompt }
  }

  throw new Error('unsupported_prompt_response')
}
