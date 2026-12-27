import { useEffect, useRef, useState } from "react"
import { Alert, Button, Card, Empty, Tag } from "antd"
import { createSSEClient } from "./sse/createSSEClient"
import ComponentRenderer from "./renderer/ComponentRenderer"
import type { PageNode, SSEClient } from "./types"

type Status = "idle" | "streaming" | "done" | "error"

const EVENT_LABEL: Record<string, string> = { start: "开始", page: "数据块", done: "结束" }
const STATUS_META: Record<Status, { text: string; color: string }> = {
  idle: { text: "未连接", color: "default" },
  streaming: { text: "接收中…", color: "processing" },
  done: { text: "完成", color: "success" },
  error: { text: "出错", color: "error" },
}

export default function App() {
  const [page, setPage] = useState<PageNode[] | null>(null) // 解析完成的页面定义（节点数组）
  const [status, setStatus] = useState<Status>("idle")
  const [stats, setStats] = useState({ events: 0, chars: 0 })
  const [error, setError] = useState("")
  const [logs, setLogs] = useState<string[]>([])
  const clientRef = useRef<SSEClient | null>(null)

  const connect = () => {
    setStatus("streaming")
    setPage(null)
    setError("")
    setLogs([])
    setStats({ events: 0, chars: 0 })

    clientRef.current?.close()
    clientRef.current = createSSEClient("/api/page", {
      onEvent(event, index) {
        setStats((s) => ({ events: index, chars: s.chars + event.data.length }))
        const label = EVENT_LABEL[event.event] || event.event
        const snippet =
          event.data.length > 40 ? event.data.slice(0, 40) + "…" : event.data
        setLogs((ls) => [...ls.slice(-7), `${label}：${snippet}`])
      },
      onMessage(json) {
        // 收到完整页面定义，交给渲染器
        const list = Array.isArray(json) ? (json as PageNode[]) : [json as PageNode]
        setPage(list)
      },
      onDone() {
        setStatus("done")
      },
      onError(err) {
        setStatus("error")
        setError(err.message)
      },
    })
    clientRef.current.open()
  }

  useEffect(() => {
    connect()
    return () => clientRef.current?.close()
    // 仅在挂载时自动连接一次
  }, [])

  return (
    <div className="app">
      <header className="app-header">
        <div>
          <h1>SSE 流式接收 · 低代码页面逐组件渲染</h1>
          <p className="sub">mock 接口流式返回一份页面定义（JSON），客户端实时接收并递归渲染成 UI</p>
        </div>
        <Button type="primary" onClick={connect}>
          重新连接
        </Button>
      </header>

      <div className="status-bar">
        <Tag color={STATUS_META[status].color}>{STATUS_META[status].text}</Tag>
        <span className="stats">
          事件 <b>{stats.events}</b> 个 · 累计 <b>{stats.chars}</b> 字符
        </span>
      </div>

      {error && <Alert type="error" showIcon message={error} style={{ marginBottom: 12 }} />}

      <div className="cols">
        <Card size="small" title="① 渲染结果">
          <div className="page">
            {page == null ? (
              <Empty description="等待数据流……" />
            ) : (
              page.map((node) => <ComponentRenderer key={node.id} node={node} />)
            )}
          </div>
        </Card>

        <Card size="small" title="② SSE 事件日志">
          <ul className="logs">
            {logs.length === 0 && <li className="empty">暂无事件</li>}
            {logs.map((line, i) => (
              <li key={i}>{line}</li>
            ))}
          </ul>
        </Card>
      </div>
    </div>
  )
}
