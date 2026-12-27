import type { SSEEvent, SSEClient, SSEClientOptions } from "../types"

/**
 * SSE 接收工具（基于 fetch + ReadableStream 的流式解析）
 *
 * 为什么不用浏览器内置的 EventSource？
 * - EventSource 只支持 GET，不能自定义请求头、也不能携带请求体（POST）；
 * - EventSource 只能按行消费，拿不到原始字节流做自定义缓冲。
 *
 * 这里用 fetch + 流式读取，既能复刻 SSE 协议解析，又保留了灵活性。
 */

/**
 * 把一段原始文本解析成 SSE 事件，返回未处理完的残留文本。
 *
 * SSE 协议要点：
 * - 事件之间以「空行」(\n\n) 分隔；
 * - 每个字段行形如 `field: value`；
 * - 同一个事件里多个 `data:` 行属于同一事件，客户端需用 `\n` 拼接；
 * - 以 `:` 开头的行是注释，忽略。
 */
function parseSSEChunk(buffer: string, onEvent: (event: SSEEvent) => void): string {
  const blocks = buffer.split("\n\n")
  // 最后一块可能还没收完整，留到下一轮继续拼
  const rest = blocks.pop() ?? ""

  for (const raw of blocks) {
    const event: SSEEvent = { event: "message", data: "", id: null, retry: null }
    const dataLines: string[] = []

    for (const line of raw.split("\n")) {
      if (line === "") continue
      const colon = line.indexOf(":")
      let field: string
      let value: string
      if (colon === -1) {
        field = line
        value = ""
      } else {
        field = line.slice(0, colon)
        value = line.slice(colon + 1)
        if (value.startsWith(" ")) value = value.slice(1) // 去掉单个前导空格
      }

      if (field === "event") event.event = value
      else if (field === "id") event.id = value
      else if (field === "retry") event.retry = Number(value)
      else if (field === "data") dataLines.push(value)
      // 其它字段（含注释）忽略
    }

    event.data = dataLines.join("\n")
    onEvent(event)
  }
  return rest
}

/**
 * 创建 SSE 客户端
 * @param url 请求地址
 * @param opts 见 {@link SSEClientOptions}
 */
export function createSSEClient(url: string, opts: SSEClientOptions = {}): SSEClient {
  const { method = "GET", headers = {}, body, jsonEventNames = ["message", "page"] } = opts

  let controller: AbortController | null = null
  let closed = false

  async function open(): Promise<void> {
    controller = new AbortController()
    let frameBuffer = "" // SSE 原始帧缓冲
    let jsonBuffer = "" // 累积业务 JSON 文本（跨多个 data 事件拼接）
    let eventIndex = 0

    try {
      const res = await fetch(url, {
        method,
        headers: { Accept: "text/event-stream", ...headers },
        body,
        signal: controller.signal,
      })

      if (!res.ok || !res.body) {
        opts.onError?.(new Error(`SSE 请求失败：HTTP ${res.status}`))
        return
      }

      const decoder = new TextDecoder("utf-8")
      const reader = res.body.getReader()

      while (!closed) {
        const { value, done } = await reader.read()
        if (done) break
        // stream:true 保证多字节字符（如中文）跨 chunk 被拆开时也能正确解码
        frameBuffer += decoder.decode(value, { stream: true })

        frameBuffer = parseSSEChunk(frameBuffer, (event) => {
          eventIndex += 1
          opts.onEvent?.(event, eventIndex)

          if (event.event === "done") {
            opts.onDone?.()
            return
          }

          // 只有承载业务数据的名字才参与 JSON 累积与解析
          if (jsonEventNames.includes(event.event) && event.data) {
            jsonBuffer += event.data
            try {
              const parsed: unknown = JSON.parse(jsonBuffer)
              opts.onMessage?.(parsed, { eventIndex, chars: jsonBuffer.length })
              jsonBuffer = "" // 解析成功后清空，支持后续再来一段 JSON
            } catch {
              /* JSON 还没收完整，继续等下一个 chunk */
            }
          }
        })
      }

      // 流已结束：若还有残留文本，做一次兜底解析
      if (jsonBuffer) {
        try {
          opts.onMessage?.(JSON.parse(jsonBuffer), { eventIndex, chars: jsonBuffer.length })
        } catch (err) {
          opts.onError?.(new Error("流已结束但 JSON 不完整：" + (err as Error).message))
        }
      }
      opts.onClose?.()
    } catch (err) {
      if ((err as Error).name !== "AbortError") opts.onError?.(err as Error)
    }
  }

  function close(): void {
    closed = true
    controller?.abort()
  }

  return { open, close }
}
