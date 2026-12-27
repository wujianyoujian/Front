/*
 * @lc app=leetcode.cn id=61 lang=typescript
 *
 * [61] 旋转链表
 */

// @lc code=start
/**
 * Definition for singly-linked list.
 * class ListNode {
 *     val: number
 *     next: ListNode | null
 *     constructor(val?: number, next?: ListNode | null) {
 *         this.val = (val===undefined ? 0 : val)
 *         this.next = (next===undefined ? null : next)
 *     }
 * }
 */

function rotateRight(head: ListNode | null, k: number): ListNode | null {
  if (!head || !head?.next || k === 0) return head;

  let trim = head;
  let size = 1;

  while (trim?.next) {
    size++;
    trim = trim.next;
  }
  trim!.next = head;
  k = k % size;
  let cur = head;
  for (let i = 0; i < size - k - 1; i++) {
    cur = cur?.next;
  }

  const newHead = cur?.next;
  cur.next = null;
  return newHead;
}
// @lc code=end
