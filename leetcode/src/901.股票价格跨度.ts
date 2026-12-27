/*
 * @lc app=leetcode.cn id=901 lang=typescript
 *
 * [901] 股票价格跨度
 */

// @lc code=start
class StockSpanner {
  private stack: number[] = [];
  private nums: number[] = [];

  constructor() {
    this.stack = [];
    this.nums = [];
  }

  next(price: number): number {
    this.nums.push(price);
    let answer = 0;
    for (let i = this.nums.length - 1; i >= 0; i--) {
      if (this.nums[i] <= price) {
        answer++;
      } else {
        break;
      }
    }
    console.log(answer);
    return answer;
  }
}

/**
 * Your StockSpanner object will be instantiated and called as such:
 * var obj = new StockSpanner()
 * var param_1 = obj.next(price)
 */
// @lc code=end

let stockSpanner = new StockSpanner();
stockSpanner.next(100); // 返回 1
stockSpanner.next(80); // 返回 1
stockSpanner.next(60); // 返回 1
stockSpanner.next(70); // 返回 2
stockSpanner.next(60); // 返回 1
stockSpanner.next(75); // 返回 4，因为包含今天在内的最后 4 天的价格都小于或等于今天的价格 75。
stockSpanner.next(85); // 返回 6
