/*
 * @lc app=leetcode.cn id=144 lang=typescript
 *
 * [144] 二叉树的前序遍历
 */

class TreeNode {
  val: number;
  left: TreeNode | null;
  right: TreeNode | null;
  constructor(val?: number, left?: TreeNode | null, right?: TreeNode | null) {
    this.val = val === undefined ? 0 : val;
    this.left = left === undefined ? null : left;
    this.right = right === undefined ? null : right;
  }
}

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

function preorderTraversal(root: TreeNode | null): number[] {
  // let result = [];
  // // 递归
  // function dfs(node: TreeNode) {
  //   if (!node) return;
  //   result.push(node.val);
  //   dfs(node.left);
  //   dfs(node.right);
  // }
  // dfs(root);
  // return result;

  let stack = [root];
  let result = [];

  if (!root) return [];

  while (stack.length) {
    const node = stack.pop();
    result.push(node?.val);
    node?.right && stack.push(node.right);
    node?.left && stack.push(node.left);
  }
  return result;
}
// @lc code=end
