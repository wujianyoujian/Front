/*
 * @lc app=leetcode.cn id=946 lang=typescript
 *
 * [946] 验证栈序列
 */

// @lc code=start
function validateStackSequences(pushed: number[], popped: number[]): boolean {
  let stack: number[] = [];
  let j = 0;

  for (let char of pushed) {
    stack.push(char);
    while (j < popped.length && stack.length && stack[stack.length - 1] === popped[j]) {
      stack.pop();
      j++;
    }
  }

  return j === popped.length;
}
// @lc code=end
