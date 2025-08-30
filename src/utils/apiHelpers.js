export async function safeJsonParse(response) {
  const contentType = response.headers.get('content-type')
  if (!contentType || !contentType.includes('application/json')) {
    let errorText = `Server returned ${response.status}: ${response.statusText}`
    try {
      const text = await response.text()
      if (text.includes('<!DOCTYPE')) {
        errorText += ' (HTML returned instead of JSON)'
      } else if (text.length > 0) {
        errorText += ` - Response: ${text.substring(0, 200)}${text.length > 200 ? '...' : ''}`
      }
    } catch {
      errorText += ' (Could not read response text)'
    }
    throw new Error(errorText)
  }
  try {
    return await response.json()
  } catch (jsonError) {
    throw new Error(`Failed to parse JSON response: ${jsonError.message}`)
  }
}

export async function apiRequest(url, options = {}) {
  try {
    const response = await fetch(url, { headers: { 'Content-Type': 'application/json', ...(options.headers || {}) }, ...options })
    const data = await safeJsonParse(response)
    if (!response.ok) throw new Error(data.message || `API failed ${response.status}`)
    return data
  } catch (error) {
    console.error(`API request error for ${url}:`, error)
    throw error
  }
}

