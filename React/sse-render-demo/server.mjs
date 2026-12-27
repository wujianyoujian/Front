import http from "node:http"
import { readFile } from "node:fs/promises"
import path from "node:path"
import { fileURLToPath } from "node:url"

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const PORT = process.env.PORT || 4000

// 读取页面定义（一份完整的低代码 Schema），压缩成单行方便分块流式下发。
// 单行化能避免换行符干扰 SSE 的 `data:` 行拼接。
const pageJson = JSON.parse(
  await readFile(path.join(__dirname, "data", "page.json"), "utf-8")
)
const minified = JSON.stringify(pageJson)

const CHUNK_SIZE = 100 // 每次下发的字符数
const CHUNK_DELAY = 40 // 每块之间的延迟(ms)，模拟慢速流式返回

/**
 * 按 SSE 协议写一个事件：
 * - 可选的 `event:` / `id:` 字段
 * - 每个 `data:` 行前加前缀，多行数据用多个 `data:` 行表达，客户端以 `\n` 重拼
 * - 最后以一个空行结束本次事件
 */
function writeSSE(res, { event, data, id }) {
  if (id != null) res.write(`id: ${id}\n`)
  if (event) res.write(`event: ${event}\n`)
  for (const line of String(data).split("\n")) {
    res.write(`data: ${line}\n`)
  }
  res.write("\n")
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`)

  // ---------- SSE 接口 ----------
  if (url.pathname === "/api/page") {
    res.writeHead(200, {
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
      "Access-Control-Allow-Origin": "*",
    })

    // 起始事件：告知总长度，仅用于客户端展示，不参与 JSON 解析
    writeSSE(res, { event: "start", data: String(minified.length) })

    let offset = 0
    const timer = setInterval(() => {
      if (offset >= minified.length) {
        clearInterval(timer)
        writeSSE(res, { event: "done", data: "[DONE]" })
        res.end()
        return
      }
      const chunk = minified.slice(offset, offset + CHUNK_SIZE)
      offset += CHUNK_SIZE
      writeSSE(res, { event: "page", data: chunk })
    }, CHUNK_DELAY)

    req.on("close", () => clearInterval(timer))
    return
  }

  // ---------- 极简静态服务：`pnpm build` 后可独立跑 `node server.mjs` 看产物 ----------
  const dist = path.join(__dirname, "dist")
  const rel = url.pathname === "/" ? "/index.html" : url.pathname
  const filePath = path.join(dist, rel)
  const MIME = {
    ".html": "text/html; charset=utf-8",
    ".js": "text/javascript",
    ".css": "text/css",
    ".svg": "image/svg+xml",
    ".json": "application/json",
  }
  try {
    const data = await readFile(filePath)
    res.writeHead(200, { "Content-Type": MIME[path.extname(filePath)] || "application/octet-stream" })
    res.end(data)
  } catch {
    res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" })
    res.end("Not found (前端请用 `pnpm dev` 由 Vite 提供)")
  }
})

server.listen(PORT, () => {
  console.log(`[mock-sse] 已启动：http://localhost:${PORT}/api/page`)
})
