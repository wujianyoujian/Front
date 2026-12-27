/*
 * @lc app=leetcode.cn id=143 lang=typescript
 *
 * [143] 重排链表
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

/**
 Do not return anything, modify head in-place instead.
 */
function reorderList(head: ListNode | null): void {
  if (head == null || head.next === null) {
    return;
  }
  let slow = head;
  let fast = head;
  while (fast !== null && fast.next !== null) {
    slow = slow.next;
    fast = fast.next?.next;
  }
  let prev = null;
  let cur = slow;
  // 1 2 3 4 5
  while (cur) {
    let next = cur.next;
    cur.next = prev;
    prev = cur;
    cur = next;
  }

  let l1 = head;
  let l2 = prev;

  while (l2?.next !== null) {
    const t1 = l1.next;
    const t2 = l2?.next;
    l1!.next = l2;
    l2!.next = t1;
    l1 = t1;
    l2 = t2;
  }
}
// @lc code=end
