/**
 * ============ 题目：数组转树 ============
 *
 * 一、题目描述
 * 给定一个扁平结构数组（每个元素含 id 与 parentId，parentId 指向父节点 id，
 * 根节点的 parentId 约定为 0），请将其转换为嵌套的树形结构。
 *
 * 函数签名：
 *   function arrayToTree(list, options) {}
 * 其中 options 可配置字段名，默认 { id: 'id', parentId: 'parentId', children: 'children' }，
 * 要求：
 *  1. 不修改原数组、不修改原数组中的节点对象（深层拷贝语义）
 *  2. 时间复杂度 O(n)
 *
 * 二、案例（输入 → 期望输出）
 *
 * 输入：
 * const list = [
 *   { id: 1, name: '部门A', parentId: 0 },
 *   { id: 2, name: '部门B', parentId: 1 },
 *   { id: 3, name: '部门C', parentId: 1 },
 *   { id: 4, name: '部门D', parentId: 2 },
 *   { id: 5, name: '部门E', parentId: 2 },
 *   { id: 6, name: '部门F', parentId: 3 },
 * ];
 *
 * 期望输出：
 * const tree = [
 *   {
 *     id: 1, name: '部门A', parentId: 0,
 *     children: [
 *       {
 *         id: 2, name: '部门B', parentId: 1,
 *         children: [
 *           { id: 4, name: '部门D', parentId: 2, children: [] },
 *           { id: 5, name: '部门E', parentId: 2, children: [] },
 *         ],
 *       },
 *       {
 *         id: 3, name: '部门C', parentId: 1,
 *         children: [
 *           { id: 6, name: '部门F', parentId: 3, children: [] },
 *         ],
 *       },
 *     ],
 *   },
 * ];
 *
 * 三、进阶案例（边界与乱序）
 * 输入节点乱序（子节点排在父节点之前）时，结果必须与有序时一致：
 * const shuffled = [
 *   { id: 4, name: 'D', parentId: 2 },
 *   { id: 2, name: 'B', parentId: 1 },
 *   { id: 1, name: 'A', parentId: 0 },
 *   { id: 3, name: 'C', parentId: 1 },
 * ];
 * 期望：与按 id 顺序构建出的树一致。
 *
 * 四、自测断言思路（自行补充）
 *  1. list 为空 → 返回 []
 *  2. 原数组元素个数 === 树中节点总数（统计所有子孙）
 *  3. 找不到根的"孤儿节点"如何处理？（可丢弃、返回 null 或单独收集，请给出你的选择与理由）
 *  4. 存在多个 parentId: 0 的节点 → 返回一个"森林"（数组），而不是单个根
 *  5. 原 list 与 tree 不共享对象引用：修改 tree 中节点 name 不影响 list
 *
 * 五、追问 / 变种（想清楚即可，可另开文件实现）
 *  1. 树转数组（扁平化，可带层级 deep 字段做缩进展示）
 *  2. 给定 id，找它的祖先链路（面包屑导航）
 *  3. 给定 id，找到该节点在树中的路径（从根出发经过哪些节点）
 *  4. 前序遍历 / 深度：输出每个节点的层级
 *  5. 移除非叶子节点时子节点如何处理（上提一层 / 挂在爷爷节点下）
 *  6. 将 Vue/React 中常见的扁平路由表（path/parentPath 或 /a/b 路径字符串）转为嵌套路由
 *
 * ============ 请在下方实现，写完运行验证 ============
 */

/* ==================== 实现：由简到繁 ==================== */

/*
 * ---------- V1：最简单直观 —— 递归 + filter ----------
 * 思路：
 *   1) 根 = parentId === 0 的节点；
 *   2) 找「某个父节点的所有子节点」= 全表扫一遍 filter，再对每个子节点递归。
 * 特点：
 *   - 不依赖输入顺序（乱序也能正确组装）
 *   - 代价：每层递归都 filter 一遍 → O(n²)
 *   - 已用 {...parent} 生成新节点，不会往原对象上挂 children
 */
function arrayToTreeV1(list, rootId = 0) {
  const build = (parent) => {
    const node = { ...parent, children: [] };
    node.children = list
      .filter((item) => item.parentId === parent.id)
      .map(build); // 叶子节点：filter 为空 → children: []
    return node;
  };
  return list.filter((item) => item.parentId === rootId).map(build);
}

/*
 * ---------- V2：主流解法 —— Map 哈希索引，O(n) ----------
 * 思路：
 *   1) 第一遍：把所有节点放进 Map，key = id（每个节点预置空 children，并拷贝成新对象）
 *   2) 第二遍：遍历每个节点，通过 parentId 直接 O(1) 找到父节点挂上去；
 *      找不到父的（含根）统一收进 roots。
 * 特点：
 *   - 只需要两遍循环，乱序无影响（父节点在后面也能先挂上）
 *   - 多个 parentId=0 → 返回森林（数组）
 *   - 父节点不存在的孤儿：兜底当根，保证数据不丢（V3 会单独收孤儿）
 */
function arrayToTreeV2(list, rootId = 0) {
  // 注意：{ ...node, children: [] } 拷贝，避免改到原数组元素
  const map = new Map(list.map((node) => [node.id, { ...node, children: [] }]));
  const roots = [];
  for (const node of map.values()) {
    if (node.parentId === rootId) {
      roots.push(node);
    } else if (map.has(node.parentId)) {
      map.get(node.parentId).children.push(node); // O(1) 找到父节点并挂上
    } else {
      roots.push(node); // 孤儿（父节点 id 不存在）：兜底当根
    }
  }
  return roots;
}

/*
 * ---------- V3：健壮版 —— 可配置字段 + 深拷贝 + 孤儿单独收集 ----------
 * 相比 V2 的变化：
 *   1. options 可指定 id / parentId / children 字段名，适配 pid、menuId 等任意命名
 *   2. 用 structuredClone 深拷贝节点，彻底与源数据解耦（兼容低版本可换 JSON 大法）
 *   3. 区分「根节点」(parentId 为空/0) 与「孤儿节点」(父 id 存在但找不到)，分别返回
 * 返回：{ tree: 森林, orphans: 孤儿列表 }（只需要森林就取 .tree）
 */
function arrayToTreeV3(list, options = {}) {
  const { id = 'id', parentId = 'parentId', children = 'children' } = options;

  const deepClone = (node) =>
    typeof structuredClone === 'function'
      ? structuredClone(node) // Node ≥ 17 / 现代浏览器
      : JSON.parse(JSON.stringify(node)); // 兼容兜底

  const map = new Map();
  for (const node of list) {
    map.set(node[id], { ...deepClone(node), [children]: [] });
  }

  const tree = [];
  const orphans = [];
  for (const node of map.values()) {
    const pid = node[parentId];
    if (pid == null || pid === 0) {
      tree.push(node); // 根节点（parentId 缺失或为 0）
    } else if (map.has(pid)) {
      map.get(pid)[children].push(node);
    } else {
      orphans.push(node); // 父节点不存在 → 孤儿，单独收起来排查
    }
  }
  return { tree, orphans };
}

/* ==================== 自测（node 数组转树.js 运行） ==================== */
if (require.main === module) {
  const assert = require('assert');

  const list = [
    { id: 1, name: '部门A', parentId: 0 },
    { id: 2, name: '部门B', parentId: 1 },
    { id: 3, name: '部门C', parentId: 1 },
    { id: 4, name: '部门D', parentId: 2 },
    { id: 5, name: '部门E', parentId: 2 },
    { id: 6, name: '部门F', parentId: 3 },
  ];
  const shuffled = [list[3], list[1], list[0], list[5], list[2], list[4]]; // 乱序

  // 1. 节点总数守恒（三种实现都要全）
  const countAll = (nodes) =>
    nodes.reduce((sum, n) => sum + 1 + countAll(n.children || []), 0);
  for (const fn of [arrayToTreeV1, arrayToTreeV2]) {
    assert.strictEqual(countAll(fn(list)), list.length, `${fn.name} 节点数`);
  }

  // 2. 乱序结果 === 有序结果；V1 与 V2 结果一致
  assert.deepStrictEqual(arrayToTreeV1(shuffled), arrayToTreeV1(list), 'V1 乱序');
  assert.deepStrictEqual(arrayToTreeV2(shuffled), arrayToTreeV2(list), 'V2 乱序');
  assert.deepStrictEqual(arrayToTreeV1(list), arrayToTreeV2(list), 'V1 vs V2');

  // 3. 多根 → 森林
  const forest = arrayToTreeV2([
    { id: 1, parentId: 0 },
    { id: 2, parentId: 0 },
    { id: 3, parentId: 1 },
  ]);
  assert.strictEqual(forest.length, 2, '森林根数');

  // 4. 不修改原数据：原节点上不应出现 children 字段
  const tree1 = arrayToTreeV1(list);
  assert.strictEqual(list[0].children, undefined, 'V1 不改原节点');
  tree1[0].name = '改名了';
  assert.strictEqual(list[0].name, '部门A', 'V1 新对象与源数据解耦');

  // 5. V3：孤儿收集 + 字段可配置
  const { tree: tree3, orphans } = arrayToTreeV3(
    [
      { menuId: 10, pId: 0, title: '首页' },
      { menuId: 11, pId: 10, title: '设置' },
      { menuId: 99, pId: 888, title: '父丢了' }, // 孤儿
    ],
    { id: 'menuId', parentId: 'pId', children: 'subs' }
  );
  assert.strictEqual(tree3.length, 1, 'V3 根数量');
  assert.strictEqual(tree3[0].subs.length, 1, 'V3 挂载子节点');
  assert.strictEqual(orphans.length, 1, 'V3 收集孤儿');
  assert.strictEqual(orphans[0].menuId, 99, 'V3 孤儿内容');
  const ori = { id: 9, parentId: 0, extra: { a: 1 } };
  const v3 = arrayToTreeV3([ori]).tree[0];
  v3.extra.a = 2; // 深拷贝：改拷贝不影响源
  assert.strictEqual(ori.extra.a, 1, 'V3 深拷贝语义');

  // 期望结构预览（V2 输出）
  console.log(JSON.stringify(arrayToTreeV2(list), null, 2));
  console.log('\n✅ 全部断言通过');
}
