/*
 * @lc app=leetcode.cn id=654 lang=typescript
 *
 * [654] 最大二叉树
 */

// @lc code=start
/**
 * Definition for a binary tree node.
 * class TreeNode {
 *     val: number
 *     left: TreeNode | null
 *     right: TreeNode | null
 *     constructor(val?: number, left?: TreeNode | null, right?: TreeNode | null) {
 *         this.val = (val===undefined ? 0 : val)
 *         this.left = (left===undefined ? null : left)
 *         this.right = (right===undefined ? null : right)
 *     }
 * }
 */

function constructMaximumBinaryTree(nums: number[]): TreeNode | null {
  function build(l, r) {
    if (l >= r) return null;
    let maxIdx = l;

    for (let i = l + 1; i < r; i++) {
      if (nums[i] > nums[maxIdx]) maxIdx = i;
    }

    const root = new TreeNode(nums[maxIdx]);
    root.left = build(l, maxIdx);
    root.right = build(maxIdx + 1, r);
    return root;
  }

  return build(0, nums.length);
}
// @lc code=end
