---
name: "refresh"
description: "LeetCode 刷题刷新命令：/refresh 读取 state.json 定位当前题库，只读输出该题库完整列表 + 状态总览（固定格式）"
metadata: ["leetcode", "refresh", "practice"]
---

# /refresh 命令

刷新「当前题库」：只读，不修改任何文件。

## 行为规范

1. 读取 `题库/state.json` 获取 `bank`（当前题库名）和 `index`（当前题序号）。
2. 读取对应题库 md（`题库/{bank}.md`）。
3. 严格按下方固定格式输出该题库完整列表 + 状态总览：

```
## 📚 {题库名} 题库（已通过 X / Y）

> 当前题：{index} {title}（{problem}）｜状态：{状态}
> 刷新时间：{YYYY-MM-DD HH:mm}

### {章节标题}（{章节已通过}/{章节总数}）

| # | 题号 | 题目 | 核心考点 | 状态 | 复习次数 | 最后复习时间 | 通过时间 |
|---|---|---|---|---|---|---|---|
| …（按 md 中原顺序逐行输出） |

✅ 下一题：{nextIndex} {nextTitle}（{nextProblem}）
```

## 格式约束

- 章节标题去掉 emoji 前缀亦可，保持与 md 一致
- 表头固定为：`# | 题号 | 题目 | 核心考点 | 状态 | 复习次数 | 最后复习时间 | 通过时间`
- 只读，不改任何文件（不写 md，不写 state.json）
- 新会话/上下文丢失后用户输入 `/refresh`，也要能直接按此格式输出
