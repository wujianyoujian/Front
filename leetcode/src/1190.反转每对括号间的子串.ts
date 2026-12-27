/*
 * @lc app=leetcode.cn id=1190 lang=typescript
 *
 * [1190] 反转每对括号间的子串
 */

// @lc code=start
function reverseParentheses(s: string): string {
  let cur = "";
  let stack = [];

  for (let char of s) {
    // console.log(char);
    if (char === "(") {
      stack.push(cur);
      cur = "";
    } else if (char === ")") {
      const pre = stack.pop() as string;
      cur = pre + cur?.split("")?.reverse()?.join("");
    } else {
      cur = cur + char;
    }
  }
  return cur;
}
// @lc code=end

console.log(reverseParentheses("(u(love)i)"));
