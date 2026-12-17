<template>
  <div class="extract-container">
    <div class="header">
      <h1>🪪 身份证信息提取</h1>
      <p>基于大模型的结构化提取测试</p>
    </div>

    <div class="content-box">
      <!-- 左侧：输入区 -->
      <div class="input-section">
        <label>请粘贴身份证 OCR 文本：</label>
        <textarea 
          v-model="ocrText" 
          placeholder="例如：姓名 张三 性别 男 民族 汉 出生 1990年1月1日 住址 北京市朝阳区... 公民身份号码 110105199001011234..."
        ></textarea>
        <button @click="extract" :disabled="isLoading || !ocrText.trim()">
          {{ isLoading ? '提取中...' : '开始提取' }}
        </button>
      </div>

      <!-- 右侧：结果展示区 -->
      <div class="result-section" v-if="result">
        <label>提取结果：</label>
        <div class="card-preview">
          <div class="field"><span>姓名：</span> {{ result.name }}</div>
          <div class="field"><span>性别：</span> {{ result.gender }}</div>
          <div class="field"><span>民族：</span> {{ result.ethnicity }}</div>
          <div class="field"><span>出生：</span> {{ result.birthDate }}</div>
          <div class="field"><span>住址：</span> {{ result.address }}</div>
          <div class="field"><span>身份证号：</span> <strong>{{ result.idNumber }}</strong></div>
          <div class="field"><span>签发机关：</span> {{ result.issuingAuthority }}</div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'

const ocrText = ref('姓名 李四 性别 女 民族 汉 出生 1995年5月20日 住址 上海市浦东新区世纪大道100号 公民身份号码 310115199505201234 签发机关 上海市公安局浦东分局')
const isLoading = ref(false)
const result = ref(null)

const extract = async () => {
  if (!ocrText.value.trim()) return
  
  isLoading.value = true
  result.value = null

  try {
    // 调用后端接口，注意这里用的是 POST + 表单传参 (和之前的 GET 不同)
    const response = await fetch('/ai/extractIdCard', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded'
      },
      body: `ocrText=${encodeURIComponent(ocrText.value)}`
    })

    if (!response.ok) throw new Error('提取失败')
    
    // 后端返回的直接就是 JSON 对象，直接解析即可
    result.value = await response.json()
  } catch (error) {
    alert('提取出错：' + error.message)
  } finally {
    isLoading.value = false
  }
}
</script>

<style scoped>
.extract-container {
  display: flex;
  flex-direction: column;
  height: 100%;
  width: 100%;
  background-color: #ffffff;
  padding: 40px;
  box-sizing: border-box;
}

.header {
  margin-bottom: 30px;
  text-align: center;
}
.header h1 { font-size: 24px; color: #1f2937; margin-bottom: 8px; }
.header p { color: #6b7280; font-size: 14px; }

.content-box {
  display: flex;
  gap: 30px;
  flex: 1;
  max-width: 1000px;
  margin: 0 auto;
  width: 100%;
}

.input-section, .result-section {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

label {
  font-weight: bold;
  color: #374151;
}

textarea {
  flex: 1;
  padding: 16px;
  border: 1px solid #e5e7eb;
  border-radius: 12px;
  resize: none;
  font-size: 14px;
  line-height: 1.6;
  background: #f9fafb;
  outline: none;
}
textarea:focus { border-color: #4f46e5; background: #fff; }

button {
  padding: 14px;
  background: #4f46e5;
  color: white;
  border: none;
  border-radius: 12px;
  font-size: 16px;
  font-weight: bold;
  cursor: pointer;
}
button:disabled { background: #ccc; }

.card-preview {
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  padding: 24px;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.field {
  font-size: 15px;
  color: #334155;
  border-bottom: 1px dashed #cbd5e1;
  padding-bottom: 12px;
}
.field:last-child { border-bottom: none; padding-bottom: 0; }
.field span { color: #64748b; display: inline-block; width: 80px; }
.field strong { color: #4f46e5; font-size: 16px; }
</style>