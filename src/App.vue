<template>
  <div class="app-wrapper">
    <!-- 左侧导航栏 -->
    <aside class="sidebar">
      <div class="logo">
        <span>🤖</span> Spring AI
      </div>
      <nav class="nav-menu">
        <router-link to="/chat" class="nav-item" active-class="active">
          <span class="icon">💬</span> 普通对话
        </router-link>
        <router-link to="/chat-stream" class="nav-item" active-class="active">
          <span class="icon">⚡</span> 流式对话
        </router-link>
        <router-link to="/idcard" class="nav-item" active-class="active">
          <span class="icon">🪪</span> 身份证提取
        </router-link>
        <router-link to="/tools" class="nav-item" active-class="active">
          <span class="icon">🛠️</span> 工具调用Function Call
        </router-link>
        <router-link to="/rag" class="nav-item" active-class="active">
          <span class="icon">📚</span> 私有知识库 Rag
        </router-link>
        <router-link to="/vision" class="nav-item" active-class="active">
          <span class="icon">📸</span> 视觉多模态
        </router-link>
      </nav>
    </aside>

    <!-- 右侧主内容区 (路由页面会在这里渲染) -->
    <main class="main-content">
      <router-view></router-view>
    </main>
  </div>
</template>

<style>
/* 全局基础重置 */
html,
body {
  margin: 0;
  padding: 0;
  height: 100vh;
  width: 100vw;
  overflow: hidden;
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
}

#app {
  height: 100%;
}

/* 整体布局 */
.app-wrapper {
  display: flex;
  height: 100vh;
  width: 100vw;
  background-color: #ffffff;
}

/* 侧边栏 (深色背景) */
.sidebar {
  width: 260px;
  background-color: #1e1e2d;
  color: #ffffff;
  display: flex;
  flex-direction: column;
  flex-shrink: 0;
  box-shadow: 2px 0 10px rgba(0, 0, 0, 0.05);
  z-index: 10;
}

.logo {
  padding: 24px 20px;
  font-size: 20px;
  font-weight: bold;
  display: flex;
  align-items: center;
  gap: 10px;
  border-bottom: 1px solid #2d2d3d;
}

.nav-menu {
  padding: 20px 12px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

/* 导航按钮 */
.nav-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 16px;
  color: #a0a0b0;
  text-decoration: none;
  border-radius: 8px;
  font-size: 15px;
  transition: all 0.2s ease;
}

.nav-item:hover {
  background-color: #2a2a3d;
  color: #ffffff;
}

.nav-item.active {
  background-color: #4f46e5;
  color: #ffffff;
  font-weight: 500;
  box-shadow: 0 4px 12px rgba(79, 70, 229, 0.3);
}

/* 右侧主内容区 */
.main-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  position: relative;
}
</style>