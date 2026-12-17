<template>
  <div class="tools-container">
    <div class="header">
      <h1>🛠️ 工具调用控制台</h1>
      <p>点击下方按钮，体验大模型自动调用 Java 接口获取真实数据</p>
    </div>

    <div class="control-panel">
      <!-- 左侧：操作区 -->
      <div class="action-section">
        
        <!-- 工具 1：查天气/时间 -->
        <div class="tool-card">
          <div class="tool-icon">🌤️</div>
          <div class="tool-info">
            <h3>天气与时间查询</h3>
            <p>调用 WeatherTools 和 TimeTools</p>
          </div>
          <button @click="callWeatherTool" :disabled="isLoading" class="btn-action">
            执行测试
          </button>
        </div>

        <!-- 工具 2：查聊天记录 -->
        <div class="tool-card">
          <div class="tool-icon">📜</div>
          <div class="tool-info">
            <h3>聊天记录总结</h3>
            <p>调用 GetChatHistoryTools 查库</p>
          </div>
          <div class="input-group">
            <input 
              v-model="conversationId" 
              type="number" 
              placeholder="会话ID (如 1)" 
              class="id-input"
            />
            <button @click="callHistoryTool" :disabled="isLoading || !conversationId" class="btn-action">
              执行测试
            </button>
          </div>
        </div>

      </div>

      <!-- 右侧：结果展示区 -->
      <div class="result-section">
        <div class="result-header">
          <h3>AI 执行结果</h3>
          <span v-if="currentTool" class="tag">{{ currentTool }}</span>
        </div>
        
        <div class="result-content" :class="{ 'empty': !resultText && !isLoading }">
          <!-- 加载动画 -->
          <div v-if="isLoading" class="loading-state">
            <span class="spinner"></span>
            大模型正在思考并调用工具...
          </div>
          
          <!-- 空状态 -->
          <div v-else-if="!resultText" class="empty-state">
            👈 请在左侧选择一个工具执行
          </div>
          
          <!-- 结果展示 -->
          <div v-else class="markdown-body">
            <MarkdownRender :content="resultText" :final="true" mode="chat" />
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import MarkdownRender from 'markstream-vue'

const isLoading = ref(false)
const resultText = ref('')
const currentTool = ref('')
const conversationId = ref('1')

// 1. 调用查天气/时间接口
const callWeatherTool = async () => {
  isLoading.value = true
  resultText.value = ''
  currentTool.value = '🌤️ 天气与时间'
  
  try {
    // 这里的 message 是硬编码的测试指令
    const message = encodeURIComponent('现在几点了？顺便帮我查下北京的天气')
    const response = await fetch(`/ai/getWeather?message=${message}`)
    if (!response.ok) throw new Error('请求失败')
    resultText.value = await response.text()
  } catch (error) {
    resultText.value = '❌ 工具执行失败：' + error.message
  } finally {
    isLoading.value = false
  }
}

// 2. 调用查聊天记录接口
const callHistoryTool = async () => {
  if (!conversationId.value) return
  isLoading.value = true
  resultText.value = ''
  currentTool.value = '📜 聊天记录总结'
  
  try {
    const response = await fetch(`/ai/getChatHistory?conversationId=${conversationId.value}`)
    if (!response.ok) throw new Error('请求失败')
    resultText.value = await response.text()
  } catch (error) {
    resultText.value = '❌ 工具执行失败：' + error.message
  } finally {
    isLoading.value = false
  }
}
</script>

<style scoped>
.tools-container {
  display: flex;
  flex-direction: column;
  height: 100%;
  width: 100%;
  background-color: #f8fafc;
  padding: 30px;
  box-sizing: border-box;
}

.header {
  margin-bottom: 30px;
  text-align: center;
}
.header h1 { font-size: 24px; color: #1f2937; margin-bottom: 8px; }
.header p { color: #6b7280; font-size: 14px; }

.control-panel {
  display: flex;
  gap: 30px;
  flex: 1;
  max-width: 1200px;
  margin: 0 auto;
  width: 100%;
  overflow: hidden;
}

/* 左侧操作区 */
.action-section {
  flex: 0 0 400px;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.tool-card {
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 15px;
  box-shadow: 0 2px 4px rgba(0,0,0,0.02);
}

.tool-icon {
  font-size: 28px;
}
.tool-info h3 { margin: 0 0 5px 0; font-size: 16px; color: #1f2937; }
.tool-info p { margin: 0; font-size: 13px; color: #64748b; }

.btn-action {
  background: #4f46e5;
  color: white;
  border: none;
  border-radius: 8px;
  padding: 10px;
  font-size: 14px;
  font-weight: bold;
  cursor: pointer;
  transition: background 0.2s;
}
.btn-action:hover { background: #4338ca; }
.btn-action:disabled { background: #94a3b8; cursor: not-allowed; }

.input-group {
  display: flex;
  gap: 10px;
}
.id-input {
  width: 100px;
  padding: 8px 12px;
  border: 1px solid #cbd5e1;
  border-radius: 8px;
  outline: none;
}
.id-input:focus { border-color: #4f46e5; }

/* 右侧结果区 */
.result-section {
  flex: 1;
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  box-shadow: 0 4px 6px -1px rgba(0,0,0,0.05);
}

.result-header {
  padding: 15px 20px;
  border-bottom: 1px solid #e2e8f0;
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: #f8fafc;
}
.result-header h3 { margin: 0; font-size: 15px; color: #334155; }
.tag {
  font-size: 12px;
  background: #eef2ff;
  color: #4f46e5;
  padding: 4px 10px;
  border-radius: 12px;
}

.result-content {
  flex: 1;
  padding: 20px;
  overflow-y: auto;
}

.empty-state {
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #94a3b8;
  font-size: 15px;
}

.loading-state {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  height: 100%;
  color: #4f46e5;
  font-weight: 500;
}

.spinner {
  width: 20px;
  height: 20px;
  border: 3px solid #e0e7ff;
  border-top-color: #4f46e5;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}
@keyframes spin { to { transform: rotate(360deg); } }

/* Markdown 样式 */
.markdown-body { font-size: 15px; color: #1f2937; line-height: 1.6; }
.markdown-body :deep(pre) { background: #282c34; color: #abb2bf; padding: 12px; border-radius: 6px; overflow-x: auto; }
</style>