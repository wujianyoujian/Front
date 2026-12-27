/*
 * @lc app=leetcode.cn id=106 lang=typescript
 *
 * [106] 从中序与后序遍历序列构造二叉树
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

function buildTree(inorder: number[], postorder: number[]): TreeNode | null {
  let map = new Map<number, number>();
  let p = postorder.length - 1;

  inorder.forEach((v, i) => map.set(v, i));

  function build(l: number, r: number) {
    if (l > r) return null;
    const root = new TreeNode(postorder[p--]);
    const mid = map.get(root.val);

    root.right = build(mid + 1, r);
    root.left = build(l, mid - 1);
    return root;
  }

  return build(0, inorder.length - 1);
}
// @lc code=end
