/*
 * @lc app=leetcode.cn id=700 lang=typescript
 *
 * [700] 二叉搜索树中的搜索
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

function searchBST(root: TreeNode | null, val: number): TreeNode | null {
  // let cur = root;
  // while (cur) {
  //   if (cur.val === val) {
  //     return cur;
  //   }
  //   if (cur.val > val) {
  //     cur = cur.left;
  //   } else {
  //     cur = cur.right;
  //   }
  // }
  // return null;

  if (!root) return null;
  if (root.val === val) return root;

  if (root.val > val) return searchBST(root.left, val);
  return searchBST(root.right, val);
}
// @lc code=end
