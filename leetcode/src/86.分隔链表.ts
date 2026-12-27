/*
 * @lc app=leetcode.cn id=86 lang=typescript
 *
 * [86] 分隔链表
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

function partition(head: ListNode | null, x: number): ListNode | null {
  let largeHead = new ListNode(0);
  let smallHead = new ListNode(0);

  let l = largeHead;
  let s = smallHead;

  let cur = head;
  while (cur) {
    if (cur.val < x) {
      s.next = cur;
      s = s.next;
    } else {
      l.next = cur;
      l = l.next;
    }
    cur = cur.next;
  }

  l.next = null;
  s.next = largeHead.next;
  return smallHead.next;
}
// @lc code=end
