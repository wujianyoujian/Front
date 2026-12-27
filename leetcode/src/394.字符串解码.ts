/*
 * @lc app=leetcode.cn id=394 lang=typescript
 *
 * [394] 字符串解码
 */

// @lc code=start
function decodeString(s: string): string {
  let stack = [];
  let cur = "";
  let num = 0;

  for (let char of s) {
    if (char >= "0" && char <= "9") {
      num = num * 10 + char.charCodeAt(0) - 48;
    } else if (char === "[") {
      stack.push([cur, num]);
      cur = "";
      num = 0;
    } else if (char === "]") {
      const [pre, times] = stack.pop();
      cur = pre + cur.repeat(times);
    } else {
      cur = cur + char;
    }
  }

  return cur;
}
// @lc code=end

console.log(decodeString("3[a]2[bc]"));
