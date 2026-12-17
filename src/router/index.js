import { createRouter, createWebHistory } from 'vue-router'
import ChatView from '../views/ChatView.vue'
import ChatStreamView from '../views/ChatStreamView.vue' // 👈 引入新的流式页面
import IdCardView from '../views/IdCardView.vue'
import ToolsView from '../views/ToolsView.vue'
import RagView from '../views/RagView.vue'
import VisionView from '../views/VisionView.vue'
const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    { path: '/', redirect: '/chat' },
    { 
      path: '/chat', 
      name: 'chat', 
      component: ChatView 
    },
    { 
      path: '/chat-stream', // 👈 新增流式路由
      name: 'chatStream', 
      component: ChatStreamView 
    },
    { path: '/idcard', name: 'idcard', component: IdCardView },
    { path: '/tools', name: 'tools', component: ToolsView },
    { path: '/rag', name: 'rag', component: RagView },
{ path: '/vision', name: 'vision', component: VisionView }

  ]
})

export default router