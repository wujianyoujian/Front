/*
 * @lc app=leetcode.cn id=496 lang=typescript
 *
 * [496] 下一个更大元素 I
 */

// @lc code=start
function nextGreaterElement(nums1: number[], nums2: number[]): number[] {
  let next = new Map();
  let stack: number[] = [];

  for (let x of nums2) {
    while (stack.length && stack[stack.length - 1] < x) {
      next.set(stack.pop() as number, x);
    }
    stack.push(x);
  }

  return nums1.map((item) => next.get(item) ?? -1);
}
// @lc code=end
