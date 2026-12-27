#!/usr/bin/env node
"use strict";

/**
 * verify-watch.js
 * 监听 VS Code LeetCode 插件的提交结果：插件点击 Submit 后，CLI 在提交通过（AC）时
 * 会写入 ~/.lc/<endpoint>/stat.json（date -> { ac, ac.set: [题号...] }）。
 * 本脚本轮询该文件，发现新的 AC 题号后，按 /verify 的规则自动更新
 * 题库/*.md 的状态字段、当前题行，以及 题库/state.json。
 *
 * 用法：
 *   node .vscode/verify-watch.js             # 启动监听（VS Code 任务自动调用）
 *   node .vscode/verify-watch.js --baseline  # 仅初始化基线后退出
 */

const fs = require("fs");
const path = require("path");
const os = require("os");

const ROOT = path.resolve(__dirname, "..");
const BANK_DIR = path.join(ROOT, "题库");
const STATE_FILE = path.join(BANK_DIR, "state.json");
const SEEN_FILE = path.join(__dirname, "verify-watch.state.json");
const POLL_MS = 1500;

const STAT_FILES = [
  { key: "leetcode.cn", file: path.join(os.homedir(), ".lc", "leetcode.cn", "stat.json") },
  { key: "leetcode", file: path.join(os.homedir(), ".lc", "leetcode", "stat.json") },
];

const pad = (n) => String(n).padStart(2, "0");
function nowStr(d = new Date()) {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}
function readJson(file, fallback) {
  try {
    return JSON.parse(fs.readFileSync(file, "utf8"));
  } catch {
    return fallback;
  }
}
function log(...args) {
  console.log("[verify-watch]", ...args);
}

/* ---------- 监听 stat.json ---------- */

// 返回 { endpointKey: { "YYYY-MM-DD": [题号字符串...] } }
function snapshotStats() {
  const snap = {};
  for (const { key, file } of STAT_FILES) {
    const stats = readJson(file, null);
    if (!stats) continue;
    snap[key] = {};
    for (const [date, day] of Object.entries(stats)) {
      snap[key][date] = day && Array.isArray(day["ac.set"]) ? day["ac.set"].slice() : [];
    }
  }
  return snap;
}

function diffNew(prev, cur) {
  const out = [];
  for (const [key, dates] of Object.entries(cur)) {
    for (const [date, nums] of Object.entries(dates)) {
      const old = (prev[key] && prev[key][date]) || [];
      for (const n of nums) {
        if (!old.includes(n)) out.push({ key, date, num: String(n) });
      }
    }
  }
  return out;
}

function mergeSeen(seen, cur) {
  let changed = false;
  for (const [key, dates] of Object.entries(cur)) {
    if (!seen[key]) {
      seen[key] = {};
      changed = true;
    }
    for (const [date, nums] of Object.entries(dates)) {
      const old = seen[key][date] || [];
      const merged = Array.from(new Set([...old, ...nums]));
      if (merged.length !== old.length) {
        seen[key][date] = merged;
        changed = true;
      }
    }
  }
  return changed;
}

/* ---------- 解析题库 md ---------- */

function parseBank(file) {
  const raw = fs.readFileSync(file, "utf8");
  const eol = raw.includes("\r\n") ? "\r\n" : "\n";
  const lines = raw.split(/\r?\n/);
  let section = "";
  const rows = [];
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const h = line.match(/^##\s+(.*)$/);
    if (h) {
      section = h[1].trim();
      continue;
    }
    if (!/^\|/.test(line)) continue;
    if (!/\|\s*(未通过|已通过)\s*\|/.test(line)) continue;
    const cells = line.split("|").slice(1, -1).map((s) => s.trim());
    if (cells.length !== 8 && cells.length !== 7) continue;
    const is8 = cells.length === 8;
    const idx = is8 ? cells[0] : "";
    const numCell = is8 ? cells[1] : cells[0];
    const title = is8 ? cells[2] : cells[1];
    const m = numCell.match(/^\s*(\d+)/);
    rows.push({
      lineIndex: i,
      cells,
      is8,
      idx,
      numCell,
      num: m ? m[1] : null,
      title,
      section,
    });
  }
  return { raw, eol, lines, rows };
}

function statusIndexes(is8) {
  return is8
    ? { status: 4, review: 5, last: 6, pass: 7 } // # | 题号 | 题目 | 考点 | 状态 | 复习次数 | 最后复习时间 | 通过时间
    : { status: 3, review: 4, last: 5, pass: 6 }; // 题号 | 题目 | 考点 | 状态 | 复习次数 | 最后复习时间 | 通过时间
}

function findMatches(num) {
  const out = [];
  const files = fs
    .readdirSync(BANK_DIR)
    .filter((f) => f.endsWith(".md"))
    .sort();
  for (const f of files) {
    const bank = parseBank(path.join(BANK_DIR, f));
    for (const row of bank.rows) {
      if (row.num === num) out.push({ file: f, bank, row });
    }
  }
  return out;
}

/* ---------- AC 后同步题库 ---------- */

function handleAccepted(num) {
  const matches = findMatches(num);
  if (matches.length === 0) {
    log(`⚠️ 题号 ${num} 已 AC，但在 题库/*.md 中未找到对应题目，已跳过`);
    return;
  }
  const state = readJson(STATE_FILE, {});
  const stateBank = state.bank ? path.basename(state.bank) : "";
  const picked = matches.find((m) => m.file === stateBank) || matches[0];
  if (matches.length > 1) {
    log(`ℹ️ 题号 ${num} 出现在多个题库：${matches.map((m) => m.file).join("、")}；优先更新当前题库 ${picked.file}`);
  }

  const { file, bank, row } = picked;
  const col = statusIndexes(row.is8);
  const now = nowStr();
  const wasPassed = row.cells[col.status] === "已通过";

  row.cells[col.status] = "已通过";
  if (wasPassed) {
    const prev = Number(row.cells[col.review]) || 0;
    row.cells[col.review] = String(prev + 1);
    // 保留原通过时间
  } else {
    row.cells[col.pass] = now;
  }
  row.cells[col.last] = now;

  // 重写该行
  bank.lines[row.lineIndex] = "| " + row.cells.join(" | ") + " |";

  // 更新顶部「当前题」行
  const currentLine = `> 当前题：${row.is8 ? row.idx + " " : ""}${row.title}（${row.num}）`;
  const curIdx = bank.lines.findIndex((l) => l.startsWith("> 当前题："));
  if (curIdx >= 0) bank.lines[curIdx] = currentLine;

  fs.writeFileSync(path.join(BANK_DIR, file), bank.lines.join(bank.eol), "utf8");

  // 更新 state.json
  const newState = {
    bank: `题库/${file}`,
    index: row.is8 ? row.idx : row.num,
    problem: Number(row.num),
    title: row.title,
    updatedAt: now,
  };
  fs.writeFileSync(STATE_FILE, JSON.stringify(newState, null, 2) + "\n", "utf8");

  // 输出（与 /verify 保持一致）
  const similar = bank.rows.filter((r) => r.section === row.section && r.lineIndex !== row.lineIndex);
  const lines = [
    `🎉 检测到新的提交通过（AC）：${row.numCell.replace(/^🔥\s*|\s*🔥$/g, "")} ${row.title}`,
    `✅ 已通过（来自 LeetCode 提交）`,
    `已更新：题库/${file} · ${row.is8 ? row.idx : row.num} · ${row.title}`,
    `状态 ｜ 复习次数 ｜ 最后复习时间 ｜ 通过时间`,
    `${row.cells[col.status]} ｜ ${row.cells[col.review]} ｜ ${row.cells[col.last]} ｜ ${row.cells[col.pass]}`,
    `📚 推荐类似题目：${similar.length} 道`,
    similar
      .map((r) => `${r.is8 ? r.idx + " " : ""}${r.num ? r.num + " " : ""}${r.title}`)
      .join("、"),
  ];
  console.log(lines.map((l) => "[verify-watch] " + l).join("\n"));
}

/* ---------- 主流程 ---------- */

const args = process.argv.slice(2);
let seen = readJson(SEEN_FILE, null);

if (!seen || args.includes("--baseline")) {
  seen = snapshotStats();
  fs.writeFileSync(SEEN_FILE, JSON.stringify(seen, null, 2), "utf8");
  const total = Object.values(seen).reduce(
    (s, dates) => s + Object.values(dates).reduce((a, b) => a + b.length, 0),
    0
  );
  log(`已记录当前 AC 基线（${total} 条历史记录），之后新的 AC 会自动同步到题库`);
  if (args.includes("--baseline")) process.exit(0);
}

log("开始监听 LeetCode 提交结果（~/.lc/leetcode.cn/stat.json）…");
log("在 VS Code LeetCode 插件中点击 Submit，AC 后会自动按 /verify 规则更新题库");

setInterval(() => {
  try {
    const cur = snapshotStats();
    const fresh = diffNew(seen, cur);
    const changed = mergeSeen(seen, cur);
    if (changed) fs.writeFileSync(SEEN_FILE, JSON.stringify(seen, null, 2), "utf8");
    for (const item of fresh) {
      log(`检测到新 AC：题号 ${item.num}（${item.date}）`);
      handleAccepted(item.num);
    }
  } catch (e) {
    log("轮询出错：", e && e.message ? e.message : e);
  }
}, POLL_MS);
