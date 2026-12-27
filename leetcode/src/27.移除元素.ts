/*
 * @lc app=leetcode.cn id=27 lang=typescript
 *
 * [27] 移除元素
 */

// @lc code=start
function removeElement(nums: number[], val: number): number {
  let fastIndex = 0;
  let slowIndex = 0;

  for (; fastIndex < nums.length; fastIndex++) {
    if (nums[fastIndex] !== val) {
      nums[slowIndex] = nums[fastIndex];
      slowIndex++;
    }
  }
  return slowIndex;
}
// @lc code=end

removeElement([0, 1, 2, 2, 3, 0, 4, 2], 2);
// removeElement([3, 2, 2, 3], 3)
