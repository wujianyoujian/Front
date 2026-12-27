# SSE 流式接收 · 低代码页面逐组件渲染 Demo

mock 的 SSE 接口会**流式返回一份 JSON**，这份 JSON 其实是一份完整的低代码「页面定义」。
本项目做了两件事：

1. **SSE 接收工具** —— `src/sse/createSSEClient.js`
2. **逐组件渲染页面** —— `src/renderer/*`

## 运行

```bash
cd React/sse-render-demo
pnpm install

# 一条命令同时起 mock 服务端(4000) + Vite 前端(5173)
pnpm dev
```

浏览器打开 http://localhost:5173 即可看到：页面先显示「接收中」，数据分块流入，
收齐后把页面定义递归渲染成真实的表单 + 按钮。

也可以分开跑：

```bash
pnpm server   # 仅 mock SSE 服务端，curl -N http://localhost:4000/api/page 可看原始流
pnpm web      # 仅 Vite 前端
```

## 目录结构

```
server.mjs                      # mock SSE 服务端：把 data/page.json 分块流式下发
data/page.json                  # 页面定义（低代码 Schema，树形 children）
src/
  sse/createSSEClient.js        # ★ 1.1 SSE 接收工具（fetch + ReadableStream 流式解析）
  renderer/
    registry.js                 # componentName → React 组件 的注册表
    ComponentRenderer.jsx       # ★ 1.2 逐组件递归渲染器
    components.jsx              # 各组件实现（FlexLayout/FlexItem/Input/Radio/Select/Date/Button）
  App.jsx                       # 接线：连接 SSE → 收数据 → 渲染 + 日志
```

## 关键设计

### SSE 接收工具（createSSEClient）

- 不用浏览器内置 `EventSource`（它只支持 GET、无法自定义头/体），改用 `fetch + ReadableStream` 流式读取。
- 复刻 SSE 协议解析：按空行切分事件、解析 `event:/data:/id:/retry:` 字段、多个 `data:` 行以 `\n` 拼接。
- 跨 chunk 的多字节字符用 `TextDecoder({ stream: true })` 兜底，中文不会被拆坏。
- 因为 JSON 是分块到达的，工具会**累积 `data` 并反复尝试 `JSON.parse`**，收齐后才回调 `onMessage`，
  从而把「流式接收」和「完整业务数据」解耦开。

### 逐组件渲染（ComponentRenderer）

- 组件注册表把 `componentName` 映射成真实 React 组件；查不到就渲染 `Unknown` 兜底。
- `ComponentRenderer` 对树形 `children` 递归，容器组件（FlexLayout/FlexItem）渲染 children，叶子组件忽略。
- 组件全部用**原生 DOM** 手写（属于「组件不限」里的原生路线）；要换 antd/element 只需改 `components.jsx`，
  注册表和渲染器都不用动。

## 扩展

- **真·增量渲染**：当前是「整份 JSON 收齐后一次性递归渲染」。若想按组件流式逐个上屏，
  可让服务端按节点逐个下发（每个节点一个事件），并给客户端配一个流式 JSON 解析器。
- **换组件库**：在 `components.jsx` 里把对应组件换成 `antd` 的 `Input/Radio/Select/DatePicker/Button` 即可。
