/*
 * @lc app=leetcode.cn id=199 lang=typescript
 *
 * [199] 二叉树的右视图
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

function rightSideView(root: TreeNode | null): number[] {
  // 每一层最右边的数字

  let result = [];
  let temp: number[][] = [];
  let queue = [root];

  if (!root) {
    return [];
  }

  while (queue.length) {
    let size = queue.length;

    let cur: number[] = [];
    for (let i = 0; i < size; i++) {
      let node = queue.shift();
      cur.push(node?.val);
      node?.left && queue.push(node.left);
      node?.right && queue.push(node.right);
    }
    temp.push(cur);
  }

  for (let i = 0; i < temp.length; i++) {
    result.push(temp[i][temp[i].length - 1]);
  }
  return result;
}
// @lc code=end
