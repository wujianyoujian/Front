/*
 * @lc app=leetcode.cn id=739 lang=typescript
 *
 * [739] 每日温度
 */

// @lc code=start
function dailyTemperatures(temperatures: number[]): number[] {
  let stack: number[] = [];
  let queue = Array(temperatures.length).fill(0);

  for (let i = 0; i < temperatures.length; i++) {
    while (stack.length && temperatures[stack[stack.length - 1]] < temperatures[i]) {
      let index = stack.pop() as number;
      queue[index] = i - index;
    }
    stack.push(i);
  }

  return queue;
}
// @lc code=end
