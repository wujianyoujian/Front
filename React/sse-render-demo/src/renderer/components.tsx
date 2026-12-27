import { useState } from "react"
import type { CSSProperties, ReactNode } from "react"
import {
  Alert,
  Button as AntdButton,
  DatePicker as AntdDatePicker,
  Flex,
  Input as AntdInput,
  Radio as AntdRadio,
  Select as AntdSelect,
} from "antd"
import dayjs from "dayjs"
import type {
  ComponentProps,
  ComponentSize,
  DataSourceItem,
  ValidationRule,
} from "../types"

/**
 * 低代码组件的实现集合（antd 版本）。
 *
 * 每个组件遵循同一个约定：接收 schema 里 `props` 对象里的字段（外加 children），
 * 这样 ComponentRenderer 就能把任意节点递归地挂成真实的 UI。
 *
 * 这里统一用 antd 的 Input/Radio/Select/DatePicker/Button/Flex/Alert 实现；
 * 换成其它组件库时，只需在本文件里替换对应实现、注册表与渲染器都不用动。
 */

/* schema 里的 size → antd 的 SizeType */
const SIZE_MAP: Record<ComponentSize, "small" | "middle" | "large"> = {
  small: "small",
  medium: "middle",
  large: "large",
}
const toAntdSize = (size?: ComponentSize) => SIZE_MAP[size ?? "medium"] ?? "middle"

/* 校验规则里是否含 required */
const isRequired = (validation?: ValidationRule[]) =>
  Array.isArray(validation) && validation.some((rule) => rule.type === "required")

/* ---------- 表单字段通用外壳：负责 label + 控件 ---------- */
interface FieldProps {
  label?: string
  labelAlign?: "left" | "top"
  required?: boolean
  validation?: ValidationRule[]
  children?: ReactNode
}

function Field({ label, labelAlign = "left", required, children }: FieldProps) {
  const top = labelAlign === "top"
  return (
    <div
      className="field"
      style={{
        flexDirection: top ? "column" : "row",
        alignItems: top ? "stretch" : "center",
      }}
    >
      {label != null && label !== "" && (
        <label
          className="field-label"
          style={top ? { marginBottom: 6 } : { minWidth: 76, marginRight: 8 }}
        >
          {required && <span className="required">*</span>}
          {label}
        </label>
      )}
      <div className="field-control">{children}</div>
    </div>
  )
}

/* ---------- 布局组件 ---------- */

interface FlexLayoutProps {
  display?: "HORIZONTAL" | "VERTICAL"
  columnGap?: string | number
  rowGap?: string | number
  title?: string
}

/** 布局容器：display 决定主轴方向；columnGap/rowGap 是间距 */
export function FlexLayout(raw: ComponentProps) {
  const { display = "HORIZONTAL", columnGap, rowGap, title, children } =
    raw as FlexLayoutProps & ComponentProps
  const gap = display === "VERTICAL" ? rowGap : columnGap

  return (
    <Flex
      className="flex-layout"
      vertical={display === "VERTICAL"}
      wrap="wrap"
      gap={gap ?? 16}
    >
      {title && <div className="layout-title">{title}</div>}
      {children}
    </Flex>
  )
}

interface FlexItemProps {
  __style__?: CSSProperties
}

/** 布局单元：把 schema 里的 __style__ 透传成内联样式 */
export function FlexItem(raw: ComponentProps) {
  const { __style__ = {}, children } = raw as FlexItemProps & ComponentProps

  return (
    <Flex className="flex-item" flex="1 1 200px" style={__style__}>
      {children}
    </Flex>
  )
}

/* ---------- 表单控件组件 ---------- */

interface InputProps extends FieldProps {
  placeholder?: string
  value?: string
  htmlType?: string
  maxLength?: number
  size?: ComponentSize
  autoFocus?: boolean
  hasClear?: boolean
  disabled?: boolean
}

export function Input(raw: ComponentProps) {
  const {
    label,
    labelAlign,
    placeholder,
    value = "",
    maxLength,
    size,
    autoFocus,
    hasClear,
    disabled,
    validation,
  } = raw as InputProps
  const [v, setV] = useState(value)

  return (
    <Field label={label} labelAlign={labelAlign} required={isRequired(validation)}>
      <AntdInput
        placeholder={placeholder}
        value={v}
        maxLength={maxLength}
        autoFocus={autoFocus}
        disabled={disabled}
        size={toAntdSize(size)}
        allowClear={hasClear}
        onChange={(e) => setV(e.target.value)}
      />
    </Field>
  )
}

interface RadioProps extends FieldProps {
  dataSource?: DataSourceItem[]
  value?: string
  itemDirection?: "hoz" | "ver"
  disabled?: boolean
}

export function Radio(raw: ComponentProps) {
  const {
    label,
    labelAlign,
    dataSource = [],
    value,
    itemDirection = "hoz",
    disabled,
    validation,
  } = raw as RadioProps
  const [v, setV] = useState(value)

  return (
    <Field label={label} labelAlign={labelAlign} required={isRequired(validation)}>
      <AntdRadio.Group
        value={v}
        disabled={disabled}
        onChange={(e) => setV(e.target.value)}
        style={{
          display: "flex",
          flexDirection: itemDirection === "ver" ? "column" : "row",
          flexWrap: "wrap",
          gap: "8px 16px",
        }}
        options={dataSource.map((opt) => ({
          label: opt.text,
          value: opt.value,
          disabled: opt.disable,
        }))}
      />
    </Field>
  )
}

interface SelectProps extends FieldProps {
  dataSource?: DataSourceItem[]
  value?: string
  placeholder?: string
  size?: ComponentSize
  showSearch?: boolean
  notFoundContent?: string
  disabled?: boolean
}

export function Select(raw: ComponentProps) {
  const {
    label,
    labelAlign,
    dataSource = [],
    value = "",
    placeholder,
    size,
    showSearch,
    notFoundContent,
    disabled,
    validation,
  } = raw as SelectProps
  const [v, setV] = useState(value)

  return (
    <Field label={label} labelAlign={labelAlign} required={isRequired(validation)}>
      <AntdSelect
        value={v}
        placeholder={placeholder}
        disabled={disabled}
        size={toAntdSize(size)}
        showSearch={showSearch}
        notFoundContent={notFoundContent}
        options={dataSource.map((opt) => ({ label: opt.text, value: opt.value }))}
        onChange={(val) => setV(val as string)}
      />
    </Field>
  )
}

interface DateProps extends FieldProps {
  value?: string
  placeholder?: string
  size?: ComponentSize
  format?: string
  hasClear?: boolean
  disabled?: boolean
}

export function DatePicker(raw: ComponentProps) {
  const {
    label,
    labelAlign,
    value = "",
    placeholder,
    size,
    format = "YYYY-MM-DD",
    hasClear,
    disabled,
    validation,
  } = raw as DateProps
  const [v, setV] = useState<string | null>(value || null)

  return (
    <Field label={label} labelAlign={labelAlign} required={isRequired(validation)}>
      <AntdDatePicker
        value={v ? dayjs(v) : null}
        placeholder={placeholder}
        disabled={disabled}
        size={toAntdSize(size)}
        format={format}
        allowClear={hasClear !== false}
        onChange={(date) => setV(date ? date.format(format) : null)}
      />
    </Field>
  )
}

const BUTTON_TYPE_MAP: Record<string, "primary" | "default" | "dashed" | "text" | "link"> = {
  primary: "primary",
  normal: "default",
  default: "default",
  dashed: "dashed",
  text: "text",
  link: "link",
}

interface ButtonProps {
  content?: string
  title?: string
  type?: string
  size?: ComponentSize
  disabled?: boolean
}

export function Button(raw: ComponentProps) {
  const { content, title, type = "normal", size, disabled } = raw as ButtonProps

  return (
    <AntdButton
      type={BUTTON_TYPE_MAP[type] ?? "default"}
      size={toAntdSize(size)}
      disabled={disabled}
    >
      {content || title || "按钮"}
    </AntdButton>
  )
}

/* ---------- 兜底：未注册组件 ---------- */
interface UnknownProps {
  componentName?: string
}

export function Unknown(raw: ComponentProps) {
  const { componentName } = raw as UnknownProps
  return (
    <Alert
      type="error"
      showIcon
      message={`未注册组件：${componentName ?? "?"}`}
    />
  )
}
