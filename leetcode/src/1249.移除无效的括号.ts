/*
 * @lc app=leetcode.cn id=1249 lang=typescript
 *
 * [1249] 移除无效的括号
 */

// @lc code=start
function minRemoveToMakeValid(s: string): string {
  let lastTag = [];
  let t = s.split("");

  for (let i = 0; i < s.length; i++) {
    let char = s[i];
    if (char === "(") {
      lastTag.push(i);
    } else if (char === ")") {
      if (s[lastTag[lastTag.length - 1]] === "(") {
        lastTag.pop();
      } else {
        lastTag.push(i);
      }
    }
  }

  // console.log(lastTag);

  lastTag.forEach((item) => {
    t[item] = "";
  });
  return t.join("");
}
// @lc code=end

console.log(minRemoveToMakeValid("lee(t(c)o)de)"));
