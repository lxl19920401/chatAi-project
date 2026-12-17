import vue from "@vitejs/plugin-vue";
import { defineConfig } from "vite";

// https://vite.dev/config/
export default defineConfig({
  devtools: {
    // Remove this `apply` property to enable devtools for build as well
    apply: "serve",
  },
  plugins: [vue()],
  server: {
    proxy: {
      // 匹配请求路径中含有 /ai 的请求
      "/ai": {
        target: "http://localhost:8080", // 后端地址
        changeOrigin: true, // 允许跨域
        // rewrite: (path) => path.replace(/^\/ai/, '') // 如果你的后端没有 /ai 前缀，需要这行。但你的后端有 /ai，所以不需要 rewrite
      },
    },
  },
});
