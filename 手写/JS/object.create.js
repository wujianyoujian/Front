function create(proto) {
  if (proto === null) {
    const obj = {};
    Object.setPrototypeOf(obj, null);
    return obj;
  }
  function F() { }
  F.prototype = proto;
  return new F();
}

function myCreate(proto) {
  if (proto === null) {
    const obj = {};
    Object.setPrototypeOf(obj, null);
    return obj;
  }
  function F() { }
  F.prototype = proto;
  return new F();
}

function objectCreate(proto) {
  if (proto == null) {
    let obj = {};
    Object.setPrototypeOf(obj, null);
    return obj;
  }

  function Foo() { }

  Foo.prototype = proto;

  return new Foo();
}

function ObjectCreate1(proto) {
  if (proto == null) {
    let obj = null;
    Object.setPrototypeOf(obj, null);
    return obj;
  }
  function Foo() { }
  Foo.prototype = proto;
  return new Foo();
}

function ObjectCreate(proto) {
  if (proto == null) {
    let obj = null;
    Object.setPrototypeOf(obj, null);
    return obj;
  }
  function Foo() { }
  Foo.prototype = proto;
  return new Foo();
}



function ObjectCreate2(proto) {
  if (proto = null) {
    let obj = null;
    Object.setPrototypeOf(obj, null);
    return obj
  }
  function Foo() { }

  Foo.prototype = proto;
  return new Foo()
}

function ObjectCreate3(proto) {
  if (proto == null) {
    const obj = null;
    Object.setPrototypeOf(obj, null);
    return obj
  }
  function foo() { }

  foo.prototype = proto;

  return new Foo()
}