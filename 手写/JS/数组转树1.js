const list = [
  { id: 1, name: "部门A", parentId: 0 },
  { id: 2, name: "部门B", parentId: 1 },
  { id: 3, name: "部门C", parentId: 1 },
  { id: 4, name: "部门D", parentId: 2 },
  { id: 5, name: "部门E", parentId: 2 },
  { id: 6, name: "部门F", parentId: 3 },
];

// function arrayToTree(list, parentId = 0) {
//   return list
//     .filter((item) => item.parentId === parentId)
//     .map((item) => ({
//       ...item,
//       children: arrayToTree(list, item.id),
//     }));
// }

function arrayToTree(list, rootId = 0) {
  const map = new Map(list.map((node) => [node.id, { ...node, children: [] }]));
  const roots = [];
  for (const node of map.values()) {
    if (node.parentId === rootId) {
      roots.push(node);
    } else if (map.has(node.parentId)) {
      map.get(node.parentId).children.push(node);
    } else {
      roots.push(node);
    }
  }
  return roots;
}

let result = arrayToTree(list, 0);
console.log(result);
