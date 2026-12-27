import { useEffect, useState } from "react"

/** 可选的预设主题色（想加新色，往这里 push 一组即可） */
export const THEME_COLORS = [
  { key: "indigo", label: "靛蓝", value: "#6366f1" },
  { key: "sky", label: "天蓝", value: "#0ea5e9" },
  { key: "emerald", label: "翡翠", value: "#10b981" },
  { key: "rose", label: "玫瑰", value: "#f43f5e" },
  { key: "amber", label: "琥珀", value: "#f59e0b" },
  { key: "violet", label: "紫罗兰", value: "#8b5cf6" },
] as const

export type ThemeColor = (typeof THEME_COLORS)[number]["value"]
export type ThemeMode = "light" | "dark"

const LS_MODE = "theme-mode"
const LS_COLOR = "theme-primary"

/** 安全读取 localStorage（隐私模式等场景可能抛异常） */
function readLS(key: string): string | null {
  try {
    return localStorage.getItem(key)
  } catch {
    return null
  }
}
function writeLS(key: string, value: string) {
  try {
    localStorage.setItem(key, value)
  } catch {
    /* ignore */
  }
}

export function useTheme() {
  // 初始值：localStorage > 默认
  const [mode, setModeState] = useState<ThemeMode>(() => (readLS(LS_MODE) === "dark" ? "dark" : "light"))
  const [primary, setPrimaryState] = useState<string>(
    () => readLS(LS_COLOR) ?? THEME_COLORS[0].value,
  )

  // 深色模式：给 <html> 加 .dark（index.css 里的 :root/.dark 变量自动切换）
  useEffect(() => {
    document.documentElement.classList.toggle("dark", mode === "dark")
    writeLS(LS_MODE, mode)
  }, [mode])

  // 主题色：把 --primary 写到 <html> 的 inline style 上
  // → @theme inline 派生出的全部 bg-primary-* / text-primary-* 立即变化
  useEffect(() => {
    document.documentElement.style.setProperty("--primary", primary)
    writeLS(LS_COLOR, primary)
  }, [primary])

  const setMode = (m: ThemeMode) => setModeState(m)
  const setPrimary = (c: string) => setPrimaryState(c)

  return { mode, primary, setMode, setPrimary }
}
