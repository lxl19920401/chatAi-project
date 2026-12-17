// src/api/chat.js

/**
 * 获取请求头（预留 Token 拦截逻辑）
 */
function getHeaders() {
  const headers = {
    'Content-Type': 'application/json',
    'Accept': 'text/event-stream, application/json'
  }
  
  // 👇 预留：未来如果接入了登录，可以直接在这里统一加上 Token
  // const token = localStorage.getItem('token')
  // if (token) {
  //   headers['Authorization'] = `Bearer ${token}`
  // }
  
  return headers
}

/**
 * 构建请求配置 (兼容 GET 和 POST)
 */
function buildRequestConfig(method, message, conversationId) {
  const config = {
    method: method.toUpperCase(),
    headers: getHeaders()
  }

  if (config.method === 'GET') {
    // GET 请求把参数拼在 URL 上 (需要调用处自己拼接)
    // 这里我们只负责处理 POST 的 body
  } else {
    // POST 请求把参数放在 body 里
    config.body = JSON.stringify({
      message,
      conversationId
    })
  }
  return config
}

/**
 * 普通阻塞式对话请求
 * @param {string} url 接口地址
 * @param {string} message 用户消息
 * @param {number|string} conversationId 会话ID
 * @param {string} method 'GET' | 'POST'
 */
export async function fetchNormalChat(url, message, conversationId, method = 'GET') {
  // 如果是 GET，把参数拼到 URL 上
  let fullUrl = url
  if (method.toUpperCase() === 'GET') {
    fullUrl = `${url}?message=${encodeURIComponent(message)}&conversationId=${conversationId}`
  }

  const config = buildRequestConfig(method, message, conversationId)
  const response = await fetch(fullUrl, config)
  
  if (!response.ok) {
    throw new Error(`请求失败: ${response.status}`)
  }
  
  return await response.text()
}

/**
 * 流式对话请求 (SSE)
 * @param {string} url 接口地址
 * @param {string} message 用户消息
 * @param {number|string} conversationId 会话ID
 * @param {function} onMessage 接收到新文本块时的回调函数
 * @param {AbortSignal} signal 用于中断请求的信号
 * @param {string} method 'GET' | 'POST'
 */
export async function fetchStreamChat(url, message, conversationId, onMessage, signal, method = 'GET') {
  let fullUrl = url
  if (method.toUpperCase() === 'GET') {
    fullUrl = `${url}?message=${encodeURIComponent(message)}&conversationId=${conversationId}`
  }

  const config = buildRequestConfig(method, message, conversationId)
  config.signal = signal

  const response = await fetch(fullUrl, config)
  
  if (!response.ok) {
    throw new Error(`请求失败: ${response.status}`)
  }

  const reader = response.body.getReader()
  const decoder = new TextDecoder('utf-8')
  let buffer = ''

  try {
    while (true) {
      const { done, value } = await reader.read()
      if (done) break

      buffer += decoder.decode(value, { stream: true })
      const events = buffer.split('\n\n')
      buffer = events.pop() || ''

      for (const event of events) {
        // 兼容标准 SSE (data: ...) 和纯文本流
        if (event.startsWith('data:')) {
          let chunkText = event.substring(5)
          chunkText = chunkText.replace(/data:\s*/g, '') // 超级清洗
          
          if (chunkText.trim() === '[DONE]') continue

          if (chunkText.trim().length > 0) {
            onMessage(chunkText)
          }
        } else if (event.trim().length > 0) {
           // 如果后端直接返回纯文本（没有 data: 前缀）
           onMessage(event)
        }
      }
    }
  } finally {
    reader.releaseLock()
  }
}