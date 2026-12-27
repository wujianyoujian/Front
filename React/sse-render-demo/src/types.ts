import type { ReactNode } from "react"

/** 低代码组件尺寸（对齐 schema 里的 small/medium/large） */
export type ComponentSize = "small" | "medium" | "large"

/** 校验规则 */
export interface ValidationRule {
  type: string
  message?: string
}

/** 下拉 / 单选等控件的数据源项 */
export interface DataSourceItem {
  text: string
  value: string
  disable?: boolean
}

/**
 * 页面定义节点（低代码 Schema，树形 children）。
 * `props` 是开放对象：不同组件类型各自解释其中的字段。
 */
export interface PageNode {
  componentName: string
  id: string
  title?: string
  props?: Record<string, unknown>
  children?: PageNode[]
}

/** 组件渲染器的通用 props：schema 的 props + 递归渲染出的 children */
export interface ComponentProps {
  id?: string
  children?: ReactNode
  [key: string]: unknown
}

/** 解析后的一次 SSE 事件 */
export interface SSEEvent {
  event: string
  data: string
  id: string | null
  retry: number | null
}

/** createSSEClient 的回调与配置 */
export interface SSEClientOptions {
  method?: string
  headers?: Record<string, string>
  body?: BodyInit
  /** 哪些事件名承载业务 JSON（默认 message/page） */
  jsonEventNames?: string[]
  onEvent?: (event: SSEEvent, index: number) => void
  onMessage?: (data: unknown, info: { eventIndex: number; chars: number }) => void
  onDone?: () => void
  onClose?: () => void
  onError?: (err: Error) => void
}

/** createSSEClient 返回的句柄 */
export interface SSEClient {
  open: () => Promise<void>
  close: () => void
}
