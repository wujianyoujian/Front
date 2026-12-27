import { THEME_COLORS, useTheme } from "../hooks/useTheme"

/** 右下角悬浮的换肤面板 */
export const ThemeControls = () => {
  const { mode, primary, setMode, setPrimary } = useTheme()

  return (
    <div className="fixed right-5 bottom-5 z-50 w-60 rounded-2xl bg-surface-card p-4 shadow-2xl ring-1 ring-line select-none">
      <p className="text-[11px] font-bold tracking-wide text-ink-muted uppercase">换肤控制台</p>

      {/* ① 明暗模式 */}
      <div className="mt-3 grid grid-cols-2 rounded-xl bg-surface p-1 text-sm">
        {(
          [
            ["light", "☀️ 浅色"],
            ["dark", "🌙 深色"],
          ] as const
        ).map(([m, label]) => (
          <button
            key={m}
            onClick={() => setMode(m)}
            className={`rounded-lg px-2 py-1.5 font-medium transition ${
              mode === m ? "bg-primary-600 font-bold text-white shadow" : "text-ink-muted hover:text-ink"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* ② 主题色 */}
      <div className="mt-4 flex items-center justify-between">
        {THEME_COLORS.map((c) => (
          <button
            key={c.key}
            title={c.label}
            onClick={() => setPrimary(c.value)}
            aria-label={`主题色：${c.label}`}
            className={`flex size-7 items-center justify-center rounded-full text-xs text-white transition hover:scale-110 ${
              primary === c.value ? "scale-110 ring-2 ring-ink ring-offset-2 ring-offset-surface-card" : ""
            }`}
            style={{ backgroundColor: c.value }}
          >
            {primary === c.value ? "✓" : ""}
          </button>
        ))}
      </div>
    </div>
  )
}
