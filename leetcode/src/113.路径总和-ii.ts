/*
 * @lc app=leetcode.cn id=113 lang=typescript
 *
 * [113] 路径总和 II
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

function pathSum(root: TreeNode | null, targetSum: number): number[][] {
  const result: number[][] = [];
  const path = [];

  function travel(node, sum: number) {
    if (!node) return;
    path.push(node.val);
    sum += node.val;

    if (node.left == null && node.right == null) {
      if (sum === targetSum) {
        result.push([...path]);
      }
    } else {
      travel(node.left, sum);
      travel(node.right, sum);
    }
    path.pop();
  }
  travel(root, 0);
  return result;
}
// @lc code=end
