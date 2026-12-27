import registry, { Unknown } from "./registry"
import type { PageNode } from "../types"

/**
 * 逐组件递归渲染器。
 *
 * 给定 schema 树中的任意节点：
 * 1. 按 componentName 查注册表得到真实组件（查不到用 Unknown 兜底）；
 * 2. 递归渲染 children，得到 React 节点数组；
 * 3. 把 props 连同渲染好的 children 一起交给组件。
 *
 * 容器组件（FlexLayout / FlexItem）会渲染 children，叶子组件会自行忽略它。
 */
export default function ComponentRenderer({ node }: { node?: PageNode }) {
  if (!node) return null

  const { componentName, props = {}, children = [], id } = node
  const Comp = registry[componentName]

  // 未注册组件直接交给 Unknown，并把 componentName 传进去便于提示
  if (!Comp) {
    return <Unknown key={id} componentName={componentName} />
  }

  const renderedChildren = children.map((child) => (
    <ComponentRenderer key={child.id} node={child} />
  ))

  return (
    <Comp key={id} id={id} {...props}>
      {renderedChildren}
    </Comp>
  )
}
