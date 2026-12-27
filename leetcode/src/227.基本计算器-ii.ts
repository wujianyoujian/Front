/*
 * @lc app=leetcode.cn id=227 lang=typescript
 *
 * [227] 基本计算器 II
 */

// @lc code=start
function calculate(s: string): number {
  let stack: number[] = [];
  let sign = "+";
  let num = 0;

  for (let i = 0; i < s.length; i++) {
    let char = s[i];
    if (char >= "0" && char <= "9") {
      num = num * 10 + char.charCodeAt(0) - 48;
    }
    if (((char < "0" || char > "9") && char !== " ") || i === s.length - 1) {
      if (sign === "+") {
        stack.push(num);
      } else if (sign === "-") {
        stack.push(-num);
      } else if (sign === "/") {
        stack.push(Math.trunc((stack.pop() as number) / num));
      } else if (sign === "*") {
        stack.push((stack.pop() as number) * num);
      }
      sign = char;
      num = 0;
    }
  }

  return stack.reduce((a, b) => a + b);
}
// @lc code=end

console.log(calculate("3+2*2"));
