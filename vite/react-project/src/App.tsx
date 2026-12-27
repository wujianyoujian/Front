import { ThemeControls } from "./components/ThemeControls"

/* ============================================================
 * 顶部：主题色 / 明暗换肤演示区
 * 配色全部使用语义令牌：
 *   bg-surface / bg-surface-card / text-ink / text-ink-muted / ring-line
 *   bg-primary-500 / text-primary-300 / from-primary-600 …（由 --primary 派生）
 * 换肤面板在右下角悬浮，改色后此处所有元素即时响应。
 * ============================================================ */
const ThemeDemo = () => {
  return (
    <main className="relative overflow-hidden">
      {/* 淡淡的主题色氛围光 */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 -top-40 h-96 bg-[radial-gradient(60%_100%_at_50%_0%,color-mix(in_srgb,var(--primary)_14%,transparent),transparent)]"
      />
      <div className="relative mx-auto max-w-4xl px-6 pt-20 pb-16">
        {/* 徽标 */}
        <span className="inline-flex items-center gap-2 rounded-full bg-primary-500/10 px-3 py-1 text-xs font-bold text-primary-600 ring-1 ring-primary-500/25 dark:text-primary-300">
          <span className="size-1.5 animate-pulse rounded-full bg-primary-500" />
          Tailwind v4 · CSS 变量换肤
        </span>

        <h1 className="mt-6 text-4xl font-black tracking-tight text-balance sm:text-5xl">
          一个变量，
          <span className="bg-gradient-to-r from-primary-600 via-primary-500 to-primary-400 bg-clip-text text-transparent">
            控制整站主题色
          </span>
        </h1>
        <p className="mt-4 max-w-2xl text-ink-muted">
          所有 bg-primary-* / text-primary-* / ring-primary-* 都由{" "}
          <code className="rounded bg-primary-500/10 px-1.5 py-0.5 font-mono text-primary-600 dark:text-primary-300">
            var(--primary)
          </code>{" "}
          用 color-mix() 实时派生。点右下角面板切换颜色与明暗，全程无需重新编译。
        </p>

        {/* 主按钮 */}
        <div className="mt-8 flex flex-wrap gap-3">
          <button className="rounded-xl bg-primary-600 px-5 py-2.5 font-semibold text-white shadow-lg shadow-primary-600/30 transition hover:bg-primary-700 active:scale-95">
            立即换肤试试
          </button>
          <button className="rounded-xl border border-primary-500/40 px-5 py-2.5 font-semibold text-primary-600 transition hover:bg-primary-500/10 dark:border-primary-400/40 dark:text-primary-300">
            次要操作
          </button>
        </div>

        {/* 搜索框：focus 光环也是主题色 */}
        <div className="mt-6 flex max-w-md gap-2">
          <input
            placeholder="搜索…（聚焦看主题色光环）"
            className="w-full rounded-xl bg-surface-card px-4 py-2.5 text-sm ring-1 ring-line transition outline-none placeholder:text-ink-muted/70 focus:ring-2 focus:ring-primary-500/60"
          />
          <button className="shrink-0 rounded-xl bg-primary-600 px-4 text-sm font-semibold text-white transition hover:bg-primary-700">
            搜索
          </button>
        </div>

        {/* 特性卡片 */}
        <div className="mt-12 grid gap-4 sm:grid-cols-3">
          {[
            ["🎨", "任意色阶", "从一档基色自动派生出 50–950，hover 变深无需自己配"],
            ["🌗", "明暗一体", "surface/ink 语义色让深浅两套自动适配，不加 dark: 前缀"],
            ["⚡", "零重编译", "改的是 CSS 变量，颜色即时响应，构建产物依旧极小"],
          ].map(([icon, t, d]) => (
            <div
              key={t}
              className="rounded-2xl bg-surface-card p-5 ring-1 ring-line transition hover:-translate-y-1 hover:shadow-xl hover:shadow-primary-500/10"
            >
              <div className="flex size-10 items-center justify-center rounded-xl bg-primary-500/12 text-xl">
                {icon}
              </div>
              <h3 className="mt-3 font-bold">{t}</h3>
              <p className="mt-1 text-sm leading-6 text-ink-muted">{d}</p>
            </div>
          ))}
        </div>

        {/* 进度条：渐变也是主题色 */}
        <div className="mt-12 rounded-2xl bg-surface-card p-6 ring-1 ring-line">
          <div className="flex justify-between text-sm font-semibold">
            <span>主题色派生演示</span>
            <span className="text-primary-600 dark:text-primary-300">color-mix()</span>
          </div>
          <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-line">
            <div className="h-full w-3/4 rounded-full bg-gradient-to-r from-primary-400 via-primary-500 to-primary-700" />
          </div>
        </div>
      </div>
    </main>
  )
}

const App = () => {
  return (
    <div className="min-h-screen bg-surface text-ink transition-colors">
      <ThemeDemo />

      {/* ▼ 你原来的练习代码，原样保留在下方 */}
      <section className="border-t border-line pt-2 pb-24">
        <p className="px-8 pt-4 text-xs font-semibold text-ink-muted">
          ▼ 下方是原有练习区（未改动）
        </p>
        <div className="space-y-4 p-8">
          <button className="font-bold rounded-lg bg-sky-500 hover:bg-sky-600 text-white px-4 py-1">按钮</button>
          <div className="w-20 h-20 bg-linear-to-r from-red-500 to-blue-400"></div>
          <div className="text-center mx-auto max-w-xs border-2 border-[#f1f1f1]">居中</div>

          <div className="p-8">
            <div className="flex items-center justify-between bg-slate-50 px-4 py-3">
              <span className="font-black text-xl">Logo</span>
              <div className="flex gap-6">
                <span>首页</span><span>产品</span><span>关于</span>
              </div>
              <button className="rounded-lg bg-sky-500 px-3 py-1.5 text-white">登录</button>
            </div>

            <div className="flex h-40 flex-col items-center justify-center gap-1 bg-gradient-to-r from-sky-500 to-violet-500 text-white">
              <span className="text-xl font-bold">Hero 标题</span>
              <span className="text-sm opacity-80">flex-col items-center justify-center</span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4 p-8">
            <button className="rounded-xl bg-sky-500 px-5 py-2.5 font-semibold text-white
       transition duration-200 hover:bg-sky-600 active:scale-95">
              按钮 · 悬停变深按下缩小
            </button>

            {/* 表单聚焦光晕 */}
            <input
              placeholder="点我聚焦看边框+光晕"
              className="w-56 rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none
       transition focus:border-sky-500 focus:ring-4 focus:ring-sky-500/30"
            />

            <button disabled className="cursor-not-allowed rounded-xl bg-slate-200 px-5 py-2.5 text-slate-400">
              禁用按钮
            </button>
          </div>
        </div>
      </section>

      {/* 右下角换肤面板 */}
      <ThemeControls />
    </div>
  )
}

export default App
