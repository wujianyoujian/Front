class MyPromise {
  constructor(executor) {
    this.state = 'pending';
    this.value = undefined;
    this.reason = undefined;

    this.onFulfilledCallbacks = [];
    this.onRejectedCallbacks = [];

    const resolve = (val) => {
      if (this.state === 'pending') {
        this.value = val;
        this.state = 'fulfilled';

        this.onFulfilledCallbacks.forEach(fn => fn())
      }
    }
    const reject = (error) => {
      if (this.state === 'pending') {
        this.reason = error;
        this.state = 'rejected';

        this.onRejectedCallbacks.forEach(fn => fn())
      }
    }

    try {
      executor(resolve, reject);
    } catch (error) {
      reject(error)
    }
  }

  then(onFulfilled, onRejected) {
    onFulfilled = typeof onFulfilled === 'function' ? onFulfilled : (v) => v;
    onRejected = typeof onRejected === 'function' ? onRejected : (r) => {
      throw r
    }

    return new MyPromise((resolve, reject) => {
      const handle = (fn, val) => {
        queueMicrotask(() => {
          try {
            const result = fn(val);
            typeof result.then === 'function' ? result.then(resolve, reject) : resolve(result);
          } catch (error) {
            reject(error)
          }
        })
      }
      if (this.state === 'pending') {
        this.onFulfilledCallbacks.push(() => handle(onFulfilled, this.value))
        this.onRejectedCallbacks.push(() => handle(onRejected, this.reason))
      }

      if (this.state === 'fulfilled') {
        handle(onFulfilled, this.value)
      }

      if (this.state === 'rejected') {
        handle(onRejected, this.reason)
      }
    });
  }

  static Resolve(val) {
    if (val instanceof MyPromise) return value
    return new MyPromise((resolve) => resolve(val))
  }

  static Reject(reason) {
    return new MyPromise((_, reject) => reject(reason))
  }

  catch(onRejected) {
    return this.then(null, onRejected);
  }

  static all(promises) {
    return new MyPromise((resolve, reject) => {
      if (promises.length === 0) {
        resolve([])
      }
      let result = [];
      let count = 0;
      promises.forEach((p, index) => {
        MyPromise.Resolve(p).then((v) => {
          result[index] = v      
          if (count++ === promises.length) {
            resolve(result)
          }
        }).catch(reject)
      })
    })
  }

  static race(promises) {

  }

  static allSettle(promises) {

  }

  finally(fn) {
    return this.then((value) => {
      return MyPromise.Resolve(fn()).then(_ => value)
    }, (reason) => {
      return MyPromise.Resolve(fn()).then(_ => { throw reason })
    })
  }
}

const p1 = new MyPromise((resolve) => {
  setTimeout(() => {
    resolve(12)
  }, 2000)
})
p1.then((val) => {
  console.log(val)
})
