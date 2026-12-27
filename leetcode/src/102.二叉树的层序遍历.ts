/*
 * @lc app=leetcode.cn id=102 lang=typescript
 *
 * [102] 二叉树的层序遍历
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

function levelOrder(root: TreeNode | null): number[][] {
  // let queue = [root];
  // let result = [];

  // if (root == null) {
  //   return [];
  // }

  // while (queue.length) {
  //   let cur = [];
  //   let size = queue.length;
  //   for (let i = 0; i < size; i++) {
  //     const node = queue.shift();

  //     cur.push(node?.val);
  //     node?.left && queue.push(node?.left);
  //     node?.right && queue.push(node?.right);
  //   }
  //   result.push(cur);
  // }
  // return result;
  let result: number[][] = [];

  function dfs(node, level) {
    if (!node) return;
    if (!result[level]) {
      result[level] = [];
    }
    result[level].push(node.val);
    dfs(node.left, level + 1);
    dfs(node.right, level + 1);
  }
  dfs(root, 0);
  return result;
}
// @lc code=end
