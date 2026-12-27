/*
 * @lc app=leetcode.cn id=94 lang=typescript
 *
 * [94] 二叉树的中序遍历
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

function inorderTraversal(root: TreeNode | null): number[] {
  // let result = [];
  // function dfs(node: TreeNode | null) {
  //   if (!node) return;
  //   dfs(node?.left);
  //   result.push(node.val);
  //   dfs(node.right);
  // }
  // dfs(root);
  // return result;

  let result = [];
  let stack = [];
  let cur = root;

  while (cur || stack.length) {
    while (cur) {
      stack.push(cur);
      cur = cur.left;
    }
    const node = stack.pop();
    result.push(node?.val);
    cur = node?.right;
  }
  return result;
}
// @lc code=end
