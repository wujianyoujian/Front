/*
 * @lc app=leetcode.cn id=71 lang=typescript
 *
 * [71] 简化路径
 */

// @lc code=start
function simplifyPath(path: string): string {
  let stack = [];
  let cur = "";
  path = path + "/";
  for (let char of path) {
    if (char === "/") {
      if (cur === ".") {
        cur = "";
        continue;
      } else if (cur == "..") {
        stack.pop();
      } else if (cur) {
        stack.push(cur);
      }
      cur = "";
    } else {
      cur = cur + char;
    }
  }
  return "/" + stack.join("/");
}
// @lc code=end

console.log(simplifyPath("/a//b////c/d//././/.."));
