import ReactDOM from "react-dom/client"
import { ConfigProvider } from "antd"
import zhCN from "antd/locale/zh_CN"
import dayjs from "dayjs"
import "dayjs/locale/zh-cn"
import App from "./App"
import "antd/dist/reset.css"
import "./index.css"

// antd 的 DatePicker 基于 dayjs，这里把语言切到中文
dayjs.locale("zh-cn")

// 注意：这里刻意不套 StrictMode —— 开发环境下它会双跑 effect，
// 导致自动连接被挂断再重建，干扰 SSE 流式演示。
ReactDOM.createRoot(document.getElementById("root")!).render(
  <ConfigProvider locale={zhCN}>
    <App />
  </ConfigProvider>
)
