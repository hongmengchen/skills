---
name: naming-component
description: 新增、修改或审查 UI 组件、组件属性和 Hook 名称时使用；覆盖标识符、导出与使用处的一致性。
metadata:
  category: naming
---

# 组件命名

## 选择名称

- 先遵循用户要求、项目规则、框架约定和相邻组件的既有风格；新增功能使用领域中已有的业务词汇。
- React 组件标识符默认使用 PascalCase，如 `TaskSummary`；自定义 Hook 默认使用 `use` 加 PascalCase，如 `useTaskFilters`。其他框架和语言遵循各自约定。
- 用名称表达职责和所代表的业务概念；容器、对话框或菜单等后缀应反映实际作用。避免含糊的 `Data`、`Manager`、`Helper`，以及仅为凑统一格式增加的后缀。
- 同一概念在组件、属性、导出和调用处使用一致词汇。遵循项目既有的属性命名和受控状态约定；不要为改名字改变行为或公开 API。
- 组件标识符和文件名独立：组件可以是 `TaskSummary`，文件可以是 `task-summary.tsx`。文件命名见同系列 `naming-file`。

## 示例

| 场景 | 建议命名 | 说明 |
| --- | --- | --- |
| 展示任务摘要的 React 组件 | `TaskSummary` | 直接表达业务对象和职责 |
| 编辑任务的对话框 | `TaskEditDialog` | 名称体现用途和交互形式 |
| 管理任务筛选状态的 Hook | `useTaskFilters` | 使用 React Hook 的 `use` 前缀 |
| 上述组件对应的文件 | `task-summary.tsx` | 文件遵循目录规则；组件标识符仍为 PascalCase |
| 既有项目使用 `TaskSummaryPanel` | 遵循该项目约定 | 不只为换名称批量重构 |

## 修改和检查

- 修改已有标识符或导出前，检查调用处、测试和公开 API；避免为风格一致而扩大修改范围。
- 命名审查默认只读；用户授权重命名后，同步更新实际引用，并运行受影响范围的类型检查或测试。区分标识符问题与文件路径问题。
