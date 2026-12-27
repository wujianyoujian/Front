/*
 * @lc app=leetcode.cn id=921 lang=typescript
 *
 * [921] 使括号有效的最少添加
 */

// @lc code=start
function minAddToMakeValid(s: string): number {
  // 就是去除 正确的 () 还剩下多少

  let stack = [];

  for (let char of s) {
    if (char === "(") {
      stack.push("(");
    } else {
      if (stack[stack.length - 1] === "(") {
        stack.pop();
      } else {
        stack.push(")");
      }
    }
  }

  return stack.length;
}
// @lc code=end

minAddToMakeValid("()");
