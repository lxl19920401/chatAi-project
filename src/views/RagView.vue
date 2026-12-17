<template>
  <div class="container">
    <div class="header">
      <h1>📚 私有知识库 RAG</h1>
      <p>上传文档存入向量库，AI 将基于你的私有数据进行回答</p>
    </div>

    <div class="content-box">
      <!-- 左侧：上传文档 -->
      <div class="left-panel">
        <div class="panel-card">
          <h3>📄 上传知识文档</h3>
          <p class="desc">仅支持 .txt 格式文件，系统将自动切片并向量化</p>
          <input type="file" ref="fileInput" accept=".txt" @change="handleFileChange" class="file-input" />
          <button @click="uploadFile" :disabled="isUploading || !selectedFile" class="btn-primary">
            {{ isUploading ? '上传并解析中...' : '确认上传至向量库' }}
          </button>
          <div v-if="uploadResult" class="result-msg">{{ uploadResult }}</div>
        </div>
      </div>

      <!-- 右侧：知识库对话 -->
      <div class="right-panel">
        <div class="chat-header">
          <h3>💬 知识库问答</h3>
        </div>
        <div class="chat-box" ref="chatBoxRef">
          <div v-if="messages.length === 0" class="empty-state">
            文件上传成功后，在此处提问 👇
          </div>
          <div v-for="(msg, index) in messages" :key="index" :class="['message', msg.role]">
            <div class="avatar">{{ msg.role === 'user' ? '👤' : '🤖' }}</div>
            <div class="bubble">
              <div v-if="msg.role === 'ai' && msg.content === '...'" class="thinking">正在检索知识库...</div>
              <MarkdownRender v-else :content="msg.content" :final="true" mode="chat" />
            </div>
          </div>
        </div>
        <div class="input-area">
          <input v-model="question" @keyup.enter="askQuestion" type="text" placeholder="输入基于文档的问题..." :disabled="isAsking" />
          <button @click="askQuestion" :disabled="isAsking || !question.trim()" class="btn-primary">提问</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, nextTick } from 'vue'
import MarkdownRender from 'markstream-vue'

// 上传相关
const fileInput = ref(null)
const selectedFile = ref(null)
const isUploading = ref(false)
const uploadResult = ref('')

// 聊天相关
const messages = ref([])
const question = ref('')
const isAsking = ref(false)
const chatBoxRef = ref(null)

const handleFileChange = (e) => {
  selectedFile.value = e.target.files[0]
}

const uploadFile = async () => {
  if (!selectedFile.value) return
  isUploading.value = true
  uploadResult.value = ''
  
  const formData = new FormData()
  formData.append('file', selectedFile.value)

  try {
    const response = await fetch('/ai/rag/upload', { method: 'POST', body: formData })
    uploadResult.value = await response.text()
  } catch (error) {
    uploadResult.value = '❌ 上传失败：' + error.message
  } finally {
    isUploading.value = false
  }
}

const askQuestion = async () => {
  const text = question.value.trim()
  if (!text || isAsking.value) return

  messages.value.push({ role: 'user', content: text })
  question.value = ''
  isAsking.value = true
  scrollToBottom()

  const aiMsgIndex = messages.value.push({ role: 'ai', content: '...' }) - 1

  try {
    const response = await fetch(`/ai/rag/ask?question=${encodeURIComponent(text)}`)
    messages.value[aiMsgIndex].content = await response.text()
  } catch (error) {
    messages.value[aiMsgIndex].content = '❌ 检索失败，请重试。'
  } finally {
    isAsking.value = false
    scrollToBottom()
  }
}

const scrollToBottom = async () => {
  await nextTick()
  if (chatBoxRef.value) chatBoxRef.value.scrollTop = chatBoxRef.value.scrollHeight
}
</script>

<style scoped>
.container { display: flex; flex-direction: column; height: 100%; width: 100%; padding: 30px; background: #f8fafc; box-sizing: border-box; }
.header { text-align: center; margin-bottom: 20px; }
.header h1 { font-size: 24px; color: #1f2937; margin: 0 0 8px; }
.header p { color: #6b7280; font-size: 14px; margin: 0; }
.content-box { display: flex; gap: 20px; flex: 1; overflow: hidden; max-width: 1200px; margin: 0 auto; width: 100%; }

/* 左侧上传 */
.left-panel { flex: 0 0 350px; display: flex; flex-direction: column; }
.panel-card { background: #fff; padding: 24px; border-radius: 12px; box-shadow: 0 2px 8px rgba(0,0,0,0.05); }
.panel-card h3 { margin: 0 0 10px; color: #1f2937; font-size: 16px; }
.desc { font-size: 13px; color: #64748b; margin-bottom: 20px; line-height: 1.5; }
.file-input { margin-bottom: 20px; width: 100%; }
.btn-primary { width: 100%; padding: 12px; background: #4f46e5; color: white; border: none; border-radius: 8px; font-weight: bold; cursor: pointer; transition: all 0.2s; }
.btn-primary:disabled { background: #94a3b8; cursor: not-allowed; }
.result-msg { margin-top: 15px; padding: 12px; background: #ecfdf5; color: #065f46; border-radius: 8px; font-size: 13px; line-height: 1.5; }

/* 右侧对话 */
.right-panel { flex: 1; background: #fff; border-radius: 12px; box-shadow: 0 2px 8px rgba(0,0,0,0.05); display: flex; flex-direction: column; overflow: hidden; }
.chat-header { padding: 15px 20px; border-bottom: 1px solid #e2e8f0; background: #f8fafc; }
.chat-header h3 { margin: 0; font-size: 15px; color: #334155; }
.chat-box { flex: 1; overflow-y: auto; padding: 20px; display: flex; flex-direction: column; gap: 15px; }
.empty-state { text-align: center; color: #94a3b8; margin-top: 50px; font-size: 14px; }

.message { display: flex; gap: 12px; max-width: 85%; }
.message.user { align-self: flex-end; flex-direction: row-reverse; }
.message.ai { align-self: flex-start; }
.avatar { width: 32px; height: 32px; background: #e2e8f0; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 16px; }
.bubble { padding: 12px 16px; border-radius: 12px; font-size: 14px; line-height: 1.6; }
.message.user .bubble { background: #4f46e5; color: white; border-top-right-radius: 2px; }
.message.ai .bubble { background: #f1f5f9; color: #1e293b; border-top-left-radius: 2px; width: 100%; }
.thinking { color: #64748b; font-style: italic; animation: pulse 1.5s infinite; }
@keyframes pulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.5; } }

.input-area { padding: 15px 20px; border-top: 1px solid #e2e8f0; display: flex; gap: 10px; }
.input-area input { flex: 1; padding: 12px 16px; border: 1px solid #cbd5e1; border-radius: 20px; outline: none; }
.input-area button { padding: 0 20px; border-radius: 20px; width: auto; }
</style>