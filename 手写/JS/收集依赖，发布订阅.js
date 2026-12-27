{
  let effectActive = null;
  let effectList = [];
  let targetMap = new WeakMap();

  function track(target, key) {
    let depsMap = targetMap.get(target);
    if (!depsMap) {
      targetMap.set(target, (depsMap = new Map()));
    }
    let deps = depsMap.get(key);
    if (!deps) {
      depsMap.set(key, (deps = new Set()));
    }
    if (effectActive) {
      deps.add(effectActive);
    }
  }

  function trigger(target, key) {
    const depsMap = targetMap.get(target);
    const deps = depsMap.get(key);

    deps?.forEach((fn) => fn());
  }

  function reactive(obj) {
    return new Proxy(obj, {
      get(target, key, receiver) {
        track(target, key);
        const resut = Reflect.get(target, key, receiver);
        return typeof resut === "object" ? reactive(resut) : resut;
      },
      set(target, key, value, receiver) {
        const result = Reflect.set(target, key, value, receiver);
        trigger(target, key);
        return result;
      },
    });
  }

  function effect(fn) {
    effectList.push(fn);
    effectActive = fn;
    fn();
    effectList.pop();
    effectActive = effectList[effectList.length - 1] ?? null;
  }

  let obj = { count: 2 };

  const state = reactive(obj);

  effect(() => {
    console.log(state.count);
  });
  state.count = 12;
}

{
  // 当前依赖
  let effectActive = null;
  let effectList = [];
  // 依赖
  // {
  //   "{ count: 2 }": {
  //       count : [fn, fn, fn]
  //    }
  // }
  let targetMap = new WeakMap();

  function track(target, key) {
    let depsMap = targetMap.get(target);
    if (!depsMap) {
      targetMap.set(target, (depsMap = new Map()));
    }
    let fns = depsMap.get(key);
    if (!fns?.length) {
      depsMap.set(key, (fns = new Set()));
    }
    if (effectActive) {
      fns.add(effectActive);
    }
  }

  function trigger(target, key) {
    const depsMap = targetMap.get(target);
    const fns = depsMap.get(key);

    fns?.forEach((fn) => fn());
  }

  function reactive(obj) {
    return new Proxy(obj, {
      get(target, key, receiver) {
        track(target, key);
        const result = Reflect.get(target, key, receiver);
        return typeof resut === "object" ? reactive(result) : result;
      },
      set(target, key, value, receiver) {
        const result = Reflect.set(target, key, value, receiver);
        trigger(target, key);
        return result;
      },
    });
  }

  function effect(fn) {
    effectList.push(fn);
    effectActive = fn;
    fn();
    effectList.pop();
    effectActive = effectList[effectList.length - 1] ?? null;
  }

  let obj = { count: 2 };

  const state = reactive(obj);

  effect(() => {
    console.log(state.count);
  });

  state.count = 12;
}

{
  let targetMap = new WeakMap();
  let activeEffect = null;
  let effectStack = [];

  function track(target, key) {
    let targetDeps = targetMap.get(target);
    if (!targetDeps) {
      targetMap.set(target, (targetDeps = new Map()));
    }
    let deps = targetDeps.get(key);
    if (!deps?.length) {
      targetDeps.set(key, (deps = new Set()));
    }
    if (activeEffect) {
      deps.add(activeEffect);
    }
  }

  function trigger(target, key) {
    let targetDeps = targetMap.get(target);
    let deps = targetDeps.get(key);

    if (deps) {
      deps.forEach((fn) => fn());
    }
  }

  function reactive(target) {
    return new Proxy(target, {
      get(target, key, receiver) {
        track(target, key);
        const result = Reflect.get(target, key, receiver);
        return typeof result === "object" ? reactive(result) : result;
      },
      set(target, key, value, receiver) {
        const result = Reflect.set(target, key, value, receiver);
        trigger(target, key);
        return result;
      },
    });
  }

  function effect(fn) {
    effectStack.push(fn);
    activeEffect = fn;
    fn();
    effectStack.pop();
    activeEffect = effectStack[effectStack.length - 1];
  }

  const count = reactive({ value: 12 });

  effect(() => {
    console.log(count.value);
  });

  count.value = 15;
}
