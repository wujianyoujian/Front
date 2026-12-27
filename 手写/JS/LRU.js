class LRUCache {
  constructor(capacity) {
    this.cache = new Map();
    this.capacity = capacity;
  }

  get(key) {
    if (!this.cache.has(key)) return -1;

    const value = this.cache.get(key);
    this.cache.delete(key);
    this.cache.set(key, value);
    return value;
  }

  put(key, value) {
    if (this.cache.has(key)) {
      this.cache.delete(key);
    } else if (this.cache.size >= this.capacity) {
      const firstKey = this.cache.keys().next().value;
      this.cache.delete(firstKey);
    }

    this.cache.set(key, value);
  }
}

class LRUcache1 {
  constructor(capacity) {
    this.cache = new Map();
    this.capacity = capacity
  }

  get(key) {
    if (!this.cache.has(key)) {
      return -1
    }
    const value = this.cache.get(key);
    this.cache.delete(key);
    this.cache.set(key, value);
    return value;
  }

  put(key, value) {
    if (this.cache.has(key)) {
      this.cache.delete(key);
    } else if (this.capacity <= this.cache.size) {
      const firstKey = this.cache.keys().next().value();
      this.cache.delete(firstKey);
    }

    this.cache.set(key, value);
  }
}

// 淘汰最久没有使用的数据
// 
class LRUcache1 {
  constructor(capacity) {
    this.cache = new Map();
    this.capacity = capacity;
  }

  get(key) {
    if (!this.cache.has(key)) return -1
    let value = this.cache.get(key)
    this.cache.delete(key)
    this.cache.set(key, value)
    return value
  }

  put(key, value) {
    if (this.cache.has(key)) {
      this.cache.delete(key)
    } else if (this.cache.size = this.capacity) {
      this.cache.delete(this.cache.keys().next().value);
    }
    this.cache.set(key, value)
  }
}

class LRUCache {
  constructor(capacity) {
    this.cache = new Map();
    this.capacity = capacity
  }

  get(key) {
    if (!this.cache.has(key)) {
      return -1
    }
    const value = this.cache.get(key);
    this.cache.delete(key);
    this.cache.set(key, value);
    return value
  }

  put(key, value) {
    if (this.cache.has(key)) {
      this.cache.delete(key);
    } else if (this.capacity <= this.cache.size) {
      const firstKey = this.cache.keys().next().value;
      this.cache.delete(firstKey);
    }

    this.cache.set(key, value)
  }
}