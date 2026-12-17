<template>
  <div class="chat-container">
    <!-- 当没有任何消息时，显示欢迎页 -->
    <div v-if="messages.length === 0" class="welcome-screen">
      <div class="welcome-title">
        <h1>✨ 今天有什么我可以帮你的吗？</h1>
        <p>基于本地 Qwen2.5 模型，支持持久化记忆</p>
      </div>
      
      <div class="input-area center-input">
        <div class="input-wrapper">
          <input 
            v-model="inputMessage" 
            @keyup.enter="sendMessage" 
            type="text" 
            placeholder="输入问题，按 Enter 发送..."
            :disabled="isLoading"
          />
          <button @click="sendMessage" :disabled="isLoading || !inputMessage.trim()" class="btn-send">
            {{ isLoading ? '思考中' : '发送' }}
          </button>
        </div>
      </div>
    </div>

    <!-- 聊天界面 -->
    <template v-else>
      <div class="chat-header">
        <span class="model-badge">💬 Qwen 2.5 - 普通对话</span>
      </div>

      <div class="chat-box" ref="chatBoxRef">
        <div 
          v-for="(msg, index) in messages" 
          :key="index" 
          :class="['message', msg.role === 'user' ? 'user-msg' : 'ai-msg']"
        >
          <div class="avatar">{{ msg.role === 'user' ? '👤' : '🤖' }}</div>
          
          <div v-if="msg.role === 'user'" class="content">{{ msg.content }}</div>
          <div v-else class="content markdown-body">
            <div v-if="!msg.content" class="thinking">正在思考中...</div>
            <MarkdownRender 
              v-else
              :content="msg.content" 
              :final="true" 
              mode="chat"
            />
          </div>
        </div>
      </div>

      <div class="input-area">
        <div class="input-wrapper">
          <input 
            v-model="inputMessage" 
            @keyup.enter="sendMessage" 
            type="text" 
            placeholder="输入问题体验普通问答..."
            :disabled="isLoading"
          />
          <button @click="sendMessage" :disabled="isLoading || !inputMessage.trim()" class="btn-send">
            {{ isLoading ? '思考中' : '发送' }}
          </button>
        </div>
      </div>
    </template>
  </div>
</template>

<script setup>
import { ref, nextTick } from 'vue'
import MarkdownRender from 'markstream-vue'
import { fetchNormalChat } from '../api/chat'

const messages = ref([])
const inputMessage = ref('')
const isLoading = ref(false)
const chatBoxRef = ref(null)
const conversationId = 1 

// 👇 定义普通对话接口的 URL
const API_URL = '/ai/chatAiMemory'

const sendMessage = async () => {
  const text = inputMessage.value.trim()
  if (!text || isLoading.value) return

  messages.value.push({ role: 'user', content: text })
  inputMessage.value = ''
  isLoading.value = true
  scrollToBottom()

  const aiMessageIndex = messages.value.push({ role: 'assistant', content: '' }) - 1

  try {
    // 👇 把 URL 作为第一个参数传进去
    const aiReply = await fetchNormalChat(API_URL, text, conversationId)
    messages.value[aiMessageIndex].content = aiReply
  } catch (error) {
    console.error('请求错误:', error)
    messages.value[aiMessageIndex].content = '❌ 请求出错，请重试'
  } finally {
    isLoading.value = false
    scrollToBottom()
  }
}

const scrollToBottom = async () => {
  await nextTick()
  if (chatBoxRef.value) {
    chatBoxRef.value.scrollTop = chatBoxRef.value.scrollHeight
  }
}
</script>

<style scoped>
.chat-container { display: flex; flex-direction: column; height: 100%; width: 100%; background-color: #ffffff; position: relative; }
.welcome-screen { flex: 1; display: flex; flex-direction: column; justify-content: center; align-items: center; padding: 0 20px; padding-bottom: 15vh; }
.welcome-title h1 { font-size: 28px; color: #1f2937; margin-bottom: 10px; font-weight: 600; }
.welcome-title p { font-size: 15px; color: #6b7280; margin-bottom: 40px; text-align: center; }
.center-input { width: 100%; max-width: 768px; border: none; background: transparent; padding: 0; }
.center-input .input-wrapper { box-shadow: 0 4px 6px -1px rgba(0,0,0,0.05), 0 2px 4px -1px rgba(0,0,0,0.03); border-radius: 28px; border: 1px solid #e5e7eb; background: #ffffff; padding: 4px; }
.center-input input { padding: 14px 24px; background: transparent; border: none; }
.center-input input:focus { box-shadow: none; }
.chat-header { padding: 15px 30px; border-bottom: 1px solid #f0f0f0; display: flex; align-items: center; }
.model-badge { font-size: 13px; background: #eef2ff; color: #4f46e5; padding: 4px 12px; border-radius: 12px; font-weight: 500; }
.chat-box { flex: 1; overflow-y: auto; padding: 30px; display: flex; flex-direction: column; gap: 24px; scroll-behavior: smooth; }
.message { display: flex; gap: 16px; max-width: 850px; width: 100%; margin: 0 auto; align-items: flex-start; }
.user-msg { flex-direction: row-reverse; }
.ai-msg { flex-direction: row; }
.avatar { width: 36px; height: 36px; background: #f3f4f6; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 18px; flex-shrink: 0; box-shadow: 0 1px 3px rgba(0,0,0,0.05); }
.content { padding: 14px 20px; border-radius: 12px; line-height: 1.6; word-break: break-word; font-size: 15px; }
.user-msg .content { background: #4f46e5; color: white; border-top-right-radius: 2px; }
.ai-msg .content { background: #f8f9fa; color: #333; border: 1px solid #eee; border-top-left-radius: 2px; width: 100%; }
.input-area { flex-shrink: 0; padding: 20px 30px 30px; background: #ffffff; border-top: 1px solid #f0f0f0; }
.input-wrapper { display: flex; gap: 12px; max-width: 850px; margin: 0 auto; width: 100%; }
.input-wrapper input { flex: 1; padding: 14px 20px; border: 1px solid #e5e5e5; border-radius: 24px; outline: none; font-size: 15px; background: #f9f9f9; transition: all 0.3s ease; }
.input-wrapper input:focus { border-color: #4f46e5; background: #ffffff; box-shadow: 0 0 0 3px rgba(79,70,229,0.1); }
.btn-send { padding: 0 28px; color: white; background: #4f46e5; border: none; border-radius: 24px; cursor: pointer; font-weight: bold; font-size: 15px; }
.btn-send:disabled { background: #ccc; cursor: not-allowed; }
.thinking { color: #888; font-style: italic; animation: blink 1.5s infinite; }
@keyframes blink { 0%, 100% { opacity: 1; } 50% { opacity: 0.5; } }
.markdown-body :deep(pre) { background: #282c34; color: #abb2bf; padding: 12px; border-radius: 6px; overflow-x: auto; margin: 10px 0; }
.markdown-body :deep(code) { font-family: Consolas, Monaco, monospace; }
.markdown-body :deep(p) { margin-top: 0; margin-bottom: 8px; }
.markdown-body :deep(p:last-child) { margin-bottom: 0; }
.chat-box::-webkit-scrollbar { width: 6px; }
.chat-box::-webkit-scrollbar-thumb { background: #d1d5db; border-radius: 3px; }
</style>