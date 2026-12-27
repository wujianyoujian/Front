/*
 * @lc app=leetcode.cn id=82 lang=typescript
 *
 * [82] 删除排序链表中的重复元素 II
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

function deleteDuplicates(head: ListNode | null): ListNode | null {
  let dumpy = new ListNode(0);
  dumpy.next = head;
  let cur = dumpy;

  while (cur.next) {
    if (cur.next.next && cur.next?.val === cur.next.next.val) {
      let val = cur.next.val;
      let temp = cur.next;
      while (temp && val === temp?.val) {
        temp = temp.next;
      }
      cur.next = temp;
    } else {
      cur = cur.next;
    }
  }
  return dumpy.next;
}
// @lc code=end
