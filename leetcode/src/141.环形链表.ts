/*
 * @lc app=leetcode.cn id=141 lang=typescript
 *
 * [141] 环形链表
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

function hasCycle(head: ListNode | null): boolean {
  // let cur = head;
  // let set = new Set();
  // while (cur) {
  //   if (set.has(cur)) {
  //     return true;
  //   }
  //   set.add(cur);
  //   cur = cur.next;
  // }
  // return false;
  // let fast = head;
  // let slow = head;

  // while (fast && fast.next) {
  //   fast = fast?.next.next;
  //   slow = slow?.next;
  //   if (fast === slow) {
  //     return true;
  //   }
  // }
  // return false;

  // let fast = head;
  // let slow = head;

  // while (fast !== null && fast.next != null) {
  //   fast = fast.next.next;
  //   slow = slow.next;

  //   if (fast === slow) {
  //     return true;
  //   }
  // }
  // return false;

  let fast = null;
  let slow = null;

  while (fast !== null && fast.next !== null) {
    fast = fast.next.next;
    slow = slow.next;

    if (fast === slow) {
      return true;
    }
  }
  return false;
}
// @lc code=end
