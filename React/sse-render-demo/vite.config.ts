import { defineConfig } from "vite"
import react from "@vitejs/plugin-react"

// 前端跑在 5173，把 /api 请求代理到 mock SSE 服务端 4000，
// 这样浏览器里的 SSE 请求无需关心跨域。
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      "/api": {
        target: "http://localhost:4000",
        changeOrigin: true,
      },
    },
  },
})
