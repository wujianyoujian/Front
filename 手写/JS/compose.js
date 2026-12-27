function compose(...fns) {
  return async function (x) {
    let result = x;
    for (let i = fns.length - 1; i > 0; i--) {
      result = await fns[i](result);
    }
    return result;
  };
}

function Compose1(fns) {
  return async function (x) {
    let result = x;

    for (let i = fns.length - 1; i > 0; i--) {
      result = await fns[i](result);
    }

    return result;
  };
}

{
  function compose(fns) {
    return function (x) {
      let result = x;

      for (let i = fns.length - 1; i > 0; i--) {
        result = fns[i](x);
      }

      return result;
    };
  }
}

function compose2(fns) {
  return function (x) {
    let result = x;
    for (let i = 0; i < fns.length; i++) {
      result = fns[i](x);
    }
    return result;
  };
}

function compose3(fns) {
  return function (x) {
    let result = x;
    for (let i = fns.length - 1; i > 0; i--) {
      result = fns[i](x);
    }
    return result;
  };
}

function compose4(fns) {
  return function (x) {
    let result = x;
    for (let i = 0; i < fns.length; i++) {
      result = fns[i](result);
    }
    return result;
  };
}

function compose5(fns) {
  return function (x) {
    let result = x;
    for (let fn of fns) {
      result = fn(result);
    }
    return result;
  };
}

function compose6(fns) {
  return function (x) {
    let result = x;

    for (let i = fns.length - 1; i > 0; i--) {
      result = fns[i](result);
    }
    return result;
  };
}
