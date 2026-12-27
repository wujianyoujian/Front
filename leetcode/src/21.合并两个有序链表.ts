/*
 * @lc app=leetcode.cn id=21 lang=typescript
 *
 * [21] 合并两个有序链表
 */

import ListNode, { createNodeList } from "./practice/单链表.ts";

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

function mergeTwoLists(list1: ListNode | null, list2: ListNode | null): ListNode | null {
  // const dump = new ListNode(0);
  // let cur = dump;

  // while (list1 != null && list2 != null) {
  //   if (list1.val <= list2.val) {
  //     cur.next = list1;
  //     list1 = list1.next;
  //   } else {
  //     cur.next = list2;
  //     list2 = list2.next;
  //   }
  //   cur = cur.next;
  // }
  // cur.next = list1 ?? list2;
  // return dump.next;
  // if (list1 == null) return list2;
  // if (list2 == null) return list1;

  // if (list1.val <= list2.val) {
  //   list1.next = mergeTwoLists(list1.next, list2);
  //   return list1;
  // } else {
  //   list2.next = mergeTwoLists(list1, list2.next);
  //   return list2;
  // }
  // const dummpy = new ListNode(0);

  // let cur = dummpy;

  // while (list1 !== null && list2 !== null) {
  //   if (list1.val < list2.val) {
  //     cur.next = list1;
  //     list1 = list1.next;
  //   } else {
  //     cur.next = list2;
  //     list2 = list2.next;
  //   }
  //   cur = cur.next;
  // }
  // cur.next = list1 ?? list2;
  // return dummpy.next;

  let dummpy = new ListNode(0);
  let cur = dummpy;
  while (list1 !== null && list2 !== null) {
    if (list1.val < list2.val) {
      cur.next = list1;
      list1 = list1.next;
    } else {
      cur.next = list2;
      list2 = list2.next;
    }
    cur = cur.next;
  }
  cur.next = list1 ?? list2;
  return dummpy.next;
}
// @lc code=end

let result = mergeTwoLists(createNodeList([1, 2, 3, 4]), createNodeList([2, 10, 11, 12]));
console.log(result);
