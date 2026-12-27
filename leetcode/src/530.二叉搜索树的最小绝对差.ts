/*
 * @lc app=leetcode.cn id=530 lang=typescript
 *
 * [530] 二叉搜索树的最小绝对差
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

function getMinimumDifference(root: TreeNode | null): number {
  let prev = null;
  let min = Infinity;

  function inOrder(node: TreeNode | null) {
    if (!node) return;
    inOrder(node.left);
    if (prev !== null) {
      min = Math.min(min, node.val - prev);
    }
    prev = node.val;
    inOrder(node.right);
  }

  inOrder(root);
  return min;
}
// @lc code=end
