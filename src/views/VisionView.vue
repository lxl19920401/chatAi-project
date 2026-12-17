<template>
  <div class="container">
    <div class="header">
      <h1>📸 多模态视觉 (Vision)</h1>
      <p>上传图片，让 AI 帮你描述图片或提取发票信息</p>
    </div>

    <div class="content-box">
      <!-- 左侧：上传图片与操作 -->
      <div class="left-panel">
        <div class="panel-card">
          <h3>🖼️ 上传图片</h3>
          <input type="file" ref="fileInput" accept="image/*" @change="handleFileChange" class="file-input" />
          
          <div class="btn-group">
            <button @click="actionType = 'describe'; submitImage()" :disabled="isProcessing || !selectedFile" class="btn-primary">
              描述图片内容
            </button>
            <!-- <button @click="actionType = 'invoice'; submitImage()" :disabled="isProcessing || !selectedFile" class="btn-primary" style="background-color: #e67e22;">
              提取发票信息
            </button> -->
          </div>
        </div>
      </div>

      <!-- 右侧：结果展示 -->
      <div class="right-panel">
        <div class="chat-header">
          <h3>✨ AI 识别结果</h3>
        </div>
        <div class="result-box">
          <div v-if="!result && !isProcessing" class="empty-state">
            👈 选择图片并点击左侧按钮
          </div>
          <div v-else-if="isProcessing" class="empty-state thinking">
            AI 正在看图解析中，请稍候...
          </div>
          <div v-else class="markdown-body">
             <MarkdownRender :content="result" :final="true" mode="chat" />
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import MarkdownRender from 'markstream-vue'

const fileInput = ref(null)
const selectedFile = ref(null)
const isProcessing = ref(false)
const result = ref('')
const actionType = ref('describe') // 'describe' 或 'invoice'

const handleFileChange = (e) => {
  selectedFile.value = e.target.files[0]
  result.value = '' // 切换文件时清空旧结果
}

const submitImage = async () => {
  if (!selectedFile.value) return
  isProcessing.value = true
  result.value = ''

  const formData = new FormData()
  formData.append('file', selectedFile.value)

  // 根据不同的按钮，请求不同的接口
  const url = actionType.value === 'describe' 
    ? '/ai/vision/describe' 
    : '/ai/vision/extract-invoice'

  try {
    const response = await fetch(url, { method: 'POST', body: formData })
    const resText = await response.text()
    
    // 尝试格式化 JSON（如果是发票提取）
    try {
      const json = JSON.parse(resText)
      result.value = "```json\n" + JSON.stringify(json, null, 2) + "\n```"
    } catch {
      result.value = resText // 如果是文本描述，直接展示
    }
  } catch (error) {
    result.value = '❌ 识别失败：' + error.message
  } finally {
    isProcessing.value = false
  }
}
</script>

<style scoped>
.container { display: flex; flex-direction: column; height: 100%; width: 100%; padding: 30px; background: #f8fafc; box-sizing: border-box; }
.header { text-align: center; margin-bottom: 20px; }
.header h1 { font-size: 24px; color: #1f2937; margin: 0 0 8px; }
.header p { color: #6b7280; font-size: 14px; margin: 0; }
.content-box { display: flex; gap: 20px; flex: 1; overflow: hidden; max-width: 1200px; margin: 0 auto; width: 100%; }

/* 左侧 */
.left-panel { flex: 0 0 350px; }
.panel-card { background: #fff; padding: 24px; border-radius: 12px; box-shadow: 0 2px 8px rgba(0,0,0,0.05); }
.panel-card h3 { margin: 0 0 20px; color: #1f2937; font-size: 16px; }
.file-input { margin-bottom: 20px; width: 100%; }
.btn-group { display: flex; flex-direction: column; gap: 10px; }
.btn-primary { width: 100%; padding: 12px; background: #4f46e5; color: white; border: none; border-radius: 8px; font-weight: bold; cursor: pointer; transition: all 0.2s; }
.btn-primary:disabled { background: #94a3b8; cursor: not-allowed; }

/* 右侧 */
.right-panel { flex: 1; background: #fff; border-radius: 12px; box-shadow: 0 2px 8px rgba(0,0,0,0.05); display: flex; flex-direction: column; overflow: hidden; }
.chat-header { padding: 15px 20px; border-bottom: 1px solid #e2e8f0; background: #f8fafc; }
.chat-header h3 { margin: 0; font-size: 15px; color: #334155; }
.result-box { flex: 1; overflow-y: auto; padding: 20px; }
.empty-state { text-align: center; color: #94a3b8; margin-top: 50px; font-size: 14px; }
.thinking { color: #4f46e5; animation: pulse 1.5s infinite; }
@keyframes pulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.5; } }

.markdown-body { font-size: 14px; color: #1e293b; line-height: 1.6; }
.markdown-body :deep(pre) { background: #282c34; color: #abb2bf; padding: 12px; border-radius: 6px; overflow-x: auto; }
</style>