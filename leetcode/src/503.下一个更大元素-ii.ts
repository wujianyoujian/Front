/*
 * @lc app=leetcode.cn id=503 lang=typescript
 *
 * [503] 下一个更大元素 II
 */

// @lc code=start
function nextGreaterElements(nums: number[]): number[] {
  let stack: number[] = [];
  let queue: number[] = Array(nums.length).fill(-1);

  for (let i = 0; i < nums.length * 2; i++) {
    while (stack.length && nums[stack[stack.length - 1]] < nums[i % nums.length]) {
      const index = stack.pop() as number;
      queue[index] = nums[i % nums.length];
    }

    if (i < nums.length) {
      stack.push(i);
    }
  }

  return queue;
}
// @lc code=end
