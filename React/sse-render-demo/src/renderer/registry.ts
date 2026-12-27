import type { ComponentType } from "react"
import type { ComponentProps } from "../types"
import {
  FlexLayout,
  FlexItem,
  Input,
  Radio,
  Select,
  DatePicker,
  Button,
  Unknown,
} from "./components"

/**
 * 组件注册表：schema 里的 componentName → 真实 React 组件。
 * 新增一种组件类型时，在这里登记即可被渲染器识别。
 */
export type SchemaComponent = ComponentType<ComponentProps>

const registry: Record<string, SchemaComponent> = {
  FlexLayout,
  FlexItem,
  Input,
  Radio,
  Select,
  Date: DatePicker, // schema 里叫 Date，这里起别名避免与内置 Date 冲突
  Button,
}

export { Unknown }
export default registry
