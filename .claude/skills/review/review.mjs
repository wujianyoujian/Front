#!/usr/bin/env node
// /review 复习计划生成器（只读）
// 依据艾宾浩斯遗忘曲线：间隔 = [1, 2, 4, 7, 15, 30, 60] 天，按「复习次数」递增
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const INTERVALS = [1, 2, 4, 7, 15, 30, 60]
const intervalFor = (count) => INTERVALS[Math.min(Math.max(count, 0), INTERVALS.length - 1)]

// ---------- 定位 题库/ 目录 ----------
function findBankDir() {
  const candidates = [
    path.resolve(process.cwd(), '题库'),
    path.resolve(process.cwd(), '../leetcode/题库'),
    path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../leetcode/题库'),
  ]
  for (const c of candidates) {
    if (fs.existsSync(c) && fs.statSync(c).isDirectory()) return c
  }
  throw new Error('找不到 题库/ 目录')
}

// ---------- 日期工具 ----------
const pad = (n) => String(n).padStart(2, '0')
const dayStart = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate())
const ymd = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
const md = (d) => `${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
const addDays = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n)
const dayDiff = (a, b) => Math.round((dayStart(b) - dayStart(a)) / 86400000)

function parseTime(str) {
  if (!str || str === '-') return null
  const m = str.match(/^(\d{4})-(\d{2})-(\d{2})(?:\s+(\d{2}):(\d{2}))?/)
  if (!m) return null
  return new Date(+m[1], +m[2] - 1, +m[3], +(m[4] || 0), +(m[5] || 0))
}

// ---------- 解析题库 md ----------
function loadProblems(bankDir) {
  const items = []
  const files = fs
    .readdirSync(bankDir)
    .filter((f) => f.endsWith('.md'))
    .sort()

  for (const file of files) {
    const bank = file.replace(/\.md$/, '')
    const lines = fs.readFileSync(path.join(bankDir, file), 'utf8').split(/\r?\n/)
    let chapter = ''
    for (const line of lines) {
      if (line.startsWith('## ')) {
        chapter = line.replace(/^##\s+/, '').trim()
        continue
      }
      if (!line.startsWith('|')) continue
      const cols = line.split('|').map((s) => s.trim())
      // 去掉首尾空串，期望 8 列
      if (cols.length < 10) continue
      const [, id, problemRaw, title, point, status, countRaw, lastRaw, passRaw] = cols
      if (!id || id === '#' || /^-+$/.test(id)) continue
      if (status !== '已通过' && status !== '未通过') continue
      const problem = (problemRaw.match(/\d+/) || [''])[0]
      items.push({
        bank,
        chapter,
        id,
        problem,
        problemRaw,
        title,
        point,
        status,
        count: parseInt(countRaw, 10) || 0,
        lastReview: parseTime(lastRaw),
        passTime: parseTime(passRaw),
      })
    }
  }
  return items
}

// ---------- 计算复习计划 ----------
function buildSchedule(items, today) {
  const overdue = []
  const dueToday = []
  const redo = []
  const upcoming = []

  for (const it of items) {
    if (it.status === '未通过') {
      // 复习过但未通过 → 立即重做
      if (it.count > 0) redo.push(it)
      continue
    }
    const base = it.lastReview || it.passTime
    if (!base) continue
    const interval = intervalFor(it.count)
    const due = addDays(base, interval)
    const overdueDays = dayDiff(due, today) // >0 逾期
    const entry = { ...it, interval, due, overdueDays }
    if (overdueDays > 0) overdue.push(entry)
    else if (overdueDays === 0) dueToday.push(entry)
    else upcoming.push(entry)
  }

  overdue.sort((a, b) => b.overdueDays - a.overdueDays)
  const byDue = (a, b) => a.due - b.due
  dueToday.sort(byDue)
  redo.sort((a, b) => (b.lastReview || 0) - (a.lastReview || 0))
  upcoming.sort(byDue)
  return { overdue, dueToday, redo, upcoming }
}

// ---------- 输出 ----------
const args = process.argv.slice(2)
const allMode = args.includes('--all') || args.includes('全部')
const daysArg = args.find((a) => a !== '--all')
const previewDays = daysArg ? Math.max(1, parseInt(daysArg, 10) || 7) : 7

const bankDir = findBankDir()
const items = loadProblems(bankDir)
const today = dayStart(new Date())
const passed = items.filter((i) => i.status === '已通过')
const { overdue, dueToday, redo, upcoming } = buildSchedule(items, today)

const problemLabel = (p) => `${p.id} ${p.problem} ${p.title}`

console.log(`## 🧠 今日复习计划（${ymd(today)}）`)
console.log()
console.log(
  `> 遗忘曲线间隔：${INTERVALS.join(' → ')} 天（按复习次数递增）｜题库 ${new Set(items.map((i) => i.bank)).size} 个 ｜ 已通过 ${passed.length} / ${items.length}`,
)
console.log(
  `> 今日待复习：${redo.length + overdue.length + dueToday.length} 题（逾期 ${overdue.length} ｜ 今日到期 ${dueToday.length} ｜ 重做 ${redo.length}）`,
)
console.log()

if (redo.length) {
  console.log(`### 🔴 重做（上次复习未通过，${redo.length} 题）`)
  console.log()
  console.log('| # | 题号 | 题目 | 题库 | 复习次数 | 上次复习 |')
  console.log('|---|---|---|---|---|---|')
  for (const p of redo) {
    console.log(
      `| ${p.id} | ${p.problemRaw} | ${p.title} | ${p.bank} | ${p.count} | ${p.lastReview ? `${ymd(p.lastReview)} ${pad(p.lastReview.getHours())}:${pad(p.lastReview.getMinutes())}` : '-'} |`,
    )
  }
  console.log()
}

if (overdue.length) {
  console.log(`### 🔴 逾期（${overdue.length} 题）`)
  console.log()
  console.log('| # | 题号 | 题目 | 核心考点 | 题库 | 复习次数 | 上次复习 | 原定复习日 | 逾期 |')
  console.log('|---|---|---|---|---|---|---|---|---|')
  for (const p of overdue) {
    const last = p.lastReview || p.passTime
    console.log(
      `| ${p.id} | ${p.problemRaw} | ${p.title} | ${p.point} | ${p.bank} | ${p.count} | ${ymd(last)} ${pad(last.getHours())}:${pad(last.getMinutes())} | ${ymd(p.due)} | ${p.overdueDays} 天 |`,
    )
  }
  console.log()
}

if (dueToday.length) {
  console.log(`### 🟠 今日到期（${dueToday.length} 题）`)
  console.log()
  console.log('| # | 题号 | 题目 | 核心考点 | 题库 | 复习次数 | 上次复习 | 本次间隔 |')
  console.log('|---|---|---|---|---|---|---|---|')
  for (const p of dueToday) {
    const last = p.lastReview || p.passTime
    console.log(
      `| ${p.id} | ${p.problemRaw} | ${p.title} | ${p.point} | ${p.bank} | ${p.count} | ${ymd(last)} ${pad(last.getHours())}:${pad(last.getMinutes())} | ${p.interval} 天 |`,
    )
  }
  console.log()
}

if (!redo.length && !overdue.length && !dueToday.length) {
  console.log('### ✅ 今日无待复习题目')
  console.log()
}

if (allMode) {
  console.log(`### 📋 全部已通过题目复习安排（${passed.length} 题，按下次复习日排序）`)
  console.log()
  console.log('| # | 题号 | 题目 | 题库 | 复习次数 | 上次复习 | 下次复习 |')
  console.log('|---|---|---|---|---|---|---|')
  const sorted = [...overdue, ...dueToday, ...upcoming].sort((a, b) => a.due - b.due)
  for (const p of sorted) {
    const last = p.lastReview || p.passTime
    console.log(
      `| ${p.id} | ${p.problemRaw} | ${p.title} | ${p.bank} | ${p.count} | ${ymd(last)} | ${ymd(p.due)} |`,
    )
  }
  console.log()
} else if (upcoming.length) {
  console.log(`### 📅 未来 ${previewDays} 天预告`)
  console.log()
  const limit = addDays(today, previewDays)
  const grouped = new Map()
  for (const p of upcoming) {
    if (p.due > limit) continue
    const key = ymd(p.due)
    if (!grouped.has(key)) grouped.set(key, [])
    grouped.get(key).push(p)
  }
  if (grouped.size) {
    console.log('| 日期 | 题量 | 题目 |')
    console.log('|---|---|---|')
    for (const [date, list] of grouped) {
      console.log(`| ${md(new Date(date))} | ${list.length} | ${list.map(problemLabel).join('、')} |`)
    }
  } else {
    console.log(`（未来 ${previewDays} 天暂无到期题目）`)
  }
  console.log()
}

console.log('⚠️ 复习完成后用 `/verify {序号}` 更新「复习次数」与「最后复习时间」，间隔会自动拉长')
