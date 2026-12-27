/*
 * @lc app=leetcode.cn id=856 lang=typescript
 *
 * [856] 括号的分数
 */

// @lc code=start
function scoreOfParentheses(s: string): number {
  const stack: number[] = [];
  let answer: number = 0;

  for (let char of s) {
    if (char === "(") {
      stack.push(0);
    } else {
      const v = stack.pop() as number;
      const val = v === 0 ? 1 : v * 2;
      if (stack.length === 0) {
        answer += val;
      } else {
        stack[stack.length - 1] += val;
      }
    }
  }

  return answer;
}
// @lc code=end

scoreOfParentheses("()");
