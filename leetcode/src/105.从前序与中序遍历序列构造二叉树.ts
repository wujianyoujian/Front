/*
 * @lc app=leetcode.cn id=105 lang=typescript
 *
 * [105] 从前序与中序遍历序列构造二叉树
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

function buildTree(preorder: number[], inorder: number[]): TreeNode | null {
  const map = new Map<number, number>();
  let p = 0;

  inorder.forEach((v, i) => map.set(v, i));

  function build(l: number, r: number) {
    if (l > r) return null;
    const root = new TreeNode(preorder[p++]);
    const mid = map.get(root.val);
    root.left = build(l, mid - 1);
    root.right = build(mid + 1, r);

    return root;
  }

  return build(0, inorder.length - 1);
}
// @lc code=end
