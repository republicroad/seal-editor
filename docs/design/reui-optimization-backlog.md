# ReUI 改造剩余清单（按价值排序）

> 本仓副本：自 jdm-editor reui 线同步（a76cb102），后续独立维护。

- 日期：2026-09-26
- 状态：**活档 · 填缝模式**——不再单独立批次，各项随主线顺做；主线 = UDF 生态
  （[playground-udf-lab-plan.md](../archive/plans/playground-udf-lab-plan.md)）
- 判据：**有对口的 ReUI 复合组件 + 交互真实升级**才算"适合优化"。primitives 本身是
  合法底座（Base UI 封装的 antd 风 API 层），用了 primitives 不构成优化理由；
  "堆叠"只有在多个面板重复手写同一种形态时才是漂移源。

## 已完成波次（不再列入）

| 波次 | 内容 | 记录 |
| --- | --- | --- |
| WS1 · 规则图 | R1–R7 全切片（节点卡/悬浮工具栏/边"+"插入/分支标签/停靠检查器/dagre 自动布局/run strip） | [development-roadmap.md](./development-roadmap.md) WS1 |
| Excel 对话框 | 三批：data-grid 地基（含 TanStack v8→9 统一）→ 双对话框改造 → 导入数据预览 | 已移植（dt 核心换装同行） |
| B 线 | expression 小件去重；stepper vendored；B2b/B3 适应性否决 | 提交 e09d0fed/87c89536 |
| dt 核心编辑器 | data-grid 换装四阶段（spike/换装/裁决/清债），index.js 累计 **-7.5kB** | [dt-datagrid-retrofit-plan.md](./archive/plans/dt-datagrid-retrofit-plan.md) |
| 三区参考 | dt-command-bar / switch 面板 / function 调试器 | 已移植（reui-retrofit-reference-for-seal-editor.md，jdm 仓） |


## 2026-10-13 重新分析（27 组件 + ultimate 全解锁增量）

> 增量口径：09-26 快照 22 组件 → 现测 27（新增 cascader/color-picker/emoji-picker/
> file-type/signature-pad/time-picker 六项）；premium blocks 636 + Motion Icons 667
> 全解锁后首扫。判据沿用档头（对口复合组件 + 交互真实升级）。

> **2026-10-15 复查**：组件 27 持平（零新增，六新组件判定全维持）；blocks 636→654（+18：chart+5/data-grid+5/ai-agents+4/application+2/solutions+2）。
> 增量要点：data-grid 新 advanced 类（格内 sparkline+KPI 带+undo toast）= dt 命中统计可视化的形态参照（非直接可用）；ai-agents 四个新 copilot 变体（corner popup/docs assistant/voice/structured answers）加厚触发项基座（ai-chat-2 仍为首选）。模板 MCP 仍不可枚举，判定不变。

> **2026-10-24 复查**：组件 27 持平；blocks **+4 = flow 类目全新**（10-15 复查后新增，4 block 全部 @xyflow/react 栈、pro 档）——①flow-1 Automation Builder（undo/redo + canvas lock + snap-to-grid + minimap + **未保存编辑 Update 钮** + 节点工具栏/右键增删复制 + docked inspector）；②flow-2 AI Agent Builder（**dagre 树布局——与本仓 auto-layout 同栈** + 命名分支路径 + connector 加步钮 + Run test 统计 passed/failed/skipped）；③flow-3 Pipeline Run Monitor（6 运行态 + 失败任务重试/聚焦 + 审批门）；④flow-4 Growth Impact Map（KPI 驱动树，与仓无关）。另：whiteboard 类（Excalidraw ×2，历次复查未录）——自由绘图非规则编辑器形态，维持否决清单同款裁定。
> 判定：**独立 demo 应用形态，非可嵌入组件——不安装**（同 data-grid 组裁定；决策图节点语义/契约面是 jdm 立法资产，graph.tsx 深度定制不换装）。形态参照三处入册：①flow-1 未保存 Update 钮 ↔ ADR-008 dirty 契约（host-owned）+ auto-persist SyncStatusBadge 的 UI 语义参照；②flow-3 运行态+失败重试聚焦 ↔ simulator/TrustChain trace 展示参照；③canvas lock / snap-to-grid 为图编辑器增强候选（未挂触发项，宿主需求驱动）。模板仍 MCP 不可枚举（10-15 结论维持），整页站定位对组件库不适用。

> **2026-11-04 复查**：组件 27 持平（gantt 组件已在 27 内，headless-first：split tree+timeline 双栏、
> day→year scale、拖拽调度、onEventUpdate/canDropEvent 与 event-calendar 同管线——历次复查未单列判定，
> 本仓无甘特场景，维持 ❌ 无场景）；icons 667 持平；blocks 658→**678（+20，全部落新类目）**。
> **flow 类目 4 持平**（flow-1/2/3/4 描述与 10-24 基线逐字一致——**react-flow 模板零更新**，
> 不安装判定维持）。增量新类目八项：**gantt(4)** / **status-tracker(4)** / **sankey-chart(3)** /
> slope-chart(2) / digital-twin(2) / travel(2) / files(1) / map(1)。与本仓相关三处形态参照入册：
> ①**chart-34 Cron Run History**（逐任务一行 + **10/20 次运行胶囊条带** HoverCard 展开 + 成功率/
> p95 汇总）↔ 运行对比/simulator 历史/深链过期检查器的「事后静态回显」列表形态——run strip 的
> 多运行横条版，触发制候选；②**gantt-3 Agent Playbook**（强制阶段依赖 + 重试泳道 + 关键路径）↔
> **workflow 双模式**（探索池主题三）survey 的编排形态语言参照（Temporal/Inngest 对标同族）；
> ③**navbar-5 Workflow Editor Navbar**（back link + active Switch + run-history + Test Run 主钮
> + Export/Duplicate more 菜单）↔ appshell skinned-header 形态对照。其余新类目与本仓无关。
> 全部维持不安装（独立 demo 形态）。

> **2026-11-25 复查（全量目录对账 + 落码核验）**：以 MCP `list_components` /
> `list_block_groups` / `search` / `get_component` 实测 + [llms.txt](https://reui.io/llms.txt)
> + [changelog v2.9.0](https://reui.io/docs/changelog)（2026-11-19）为据，逐项对账
> 历次「MCP 不可枚举」遗留。组件 27 持平；免费 examples 1,265 / 87 类；
> blocks 687（v2.9.0 由 672 加 15：13 个 data-grid-advanced + chart-55/56，
> 前数 678 与官网口径有差，不作推断）；icons 667 持平；**模板 21 补录完毕**
> （此前「MCP 不可枚举」结论作废）——Ultimate 许可、各 reui.io 页面下载、
> 非 registry 安装物、整页站定位，最接近规则编辑器的 Flowly App
> （workflow canvas + agent canvas + run dashboard）为完整 Next.js 应用，无嵌入面，
> 整类维持不适用。flow 4 / navbar-5 / chart-34 与 11-04 快照逐字一致，零更新。
> v2.9.0 新增项与规则编辑器无直接关系；v2.8.2 存在 install 名重定向
> （chart-36→Operating Margin 等），提醒安装前核对 docsUrl 与当前清单。
>
> **本次唯一实质结论修正（推翻上节「零可执行项」）**：code-block diff 能力
> **已在本仓落地，非新增可用项**——`packages/appshell/.../version-history-panel.tsx:133-169`
> 已用 LCS→`computeUnifiedPatch`→`parseUnifiedDiff`→`<CodeBlock lines>` 渲染双行号
> 行级 diff（ADR-017 同批，c-18 形态）；dt `getRowStatus` 已消费 `_diff.status`
> 三态（`packages/seal-editor/src/components/decision-table/table/table.tsx:363-373`）。
> 因此 roadmap「dt/expression 行级 diff 预览」缺的不是渲染能力而是**消费接线**：
> `getDiffContent` 已在 decision-table/expression 等六类 specification 出行级元数据
> （`nodes/specifications/decision-table.specification.tsx:142-202` 出 rules 级
> added/removed/modified + fields.previousValue），但无节点卡预览消费它。
> 该批应改为「把既有 parseUnifiedDiff + getRowStatus 铺到节点卡预览」，零新依赖，
> 不再是「缺数据层」的原判。
>
> 新增两处形态参照入册（均维持不安装）：**sheet-17/18**（Firewall rule new/edit：
> 条件构建器 Filters + 实时命中预览 + Enabled Switch + Rule/Matches 分栏；
> sheet-18 的 `DEFAULT_RULE_ID` 编辑态与 Save 仅变更时解锁贴近 ADR-008 dirty 契约，
> 替代 `filters` 单组件的是「sheet 外壳 + 命中预览」整套形态）；**data-grid-editing-2/5/6**
> 暴露本仓 dt blur-commit 语义可能缺的批量 undo（editing-5 有 undo 栈、
> editing-6 有 range editing + footer 汇总，本仓 vendored `invertDataGridCellsChange`
> 已在架但 dt 未接——待复审，非立即执行）。
>
> `filters` 判定由「❌ 无场景」改判为 **🟡 触发制候选**：唯一真正的 AND/OR 条件树组件，
> `FilterQuery` 为可嵌套分组树，`variant="advanced" advancedMode="inline"` 可入检查器；
> 产出纯 JSON 树不编译，编译到引擎输入属宿主语义。注意 `onQueryChange` 会出
> 未完成规则（空 operator / undefined value），编译前须跳过。触发条件 = 决定把规则
> 语义编译到引擎输入时，与 sheet-17/18 形态一同重启评估。
>
> **11-25 二次快扫（data-grid-advanced 13 新 block 深挖，总量与快照持平零新增）**：
> 13 个多为展示型 KPI 报表网格（heatmap/sparkline/bullet/dot matrix），与 dt 编辑语义
> 无交叠，11-04「dt 命中统计可视化形态参照」判定维持；两处弱参照补记（均触发制）：
> **advanced-7** Fourplex Pro Forma 的 **range paste 直写输入**（粘贴范围直接写单元格
> 输入——dt 已有 Excel 整表粘贴导入，单元格级 range paste 未有）；**advanced-1/5**
> 的 **bulk undo toast / in-cell quick-update with undo**（dt 走 pushUndo 栈无操作后
> toast 反馈；blur-commit 已立法迁移无增益，仅 toast 形态弱参照）。模板 21 / examples
> 1265 维持 11-25 复查结论（Flowly App 整页站不适用；examples 为组件用例聚合，
> 组件判定已覆盖不单扫）。

### 新组件判定（6 项）

| 组件 | 判定 | 落点/理由 |
| --- | --- | --- |
| **cascader** | ✅ **已落地（本档快照滞后）** | src/reui/cascader 全家已 vendored（10 文件）且双消费端在链：TypedInput 字段选择弹层 + dt 输入列字段绑定（input-field-edit buildFieldTree）——「候选」判定作废，以落码为准 |
| **time-picker** | ✅ 候选（低频） | 字段值级时间输入（TypedInput datetime 模式 / dt 值单元格）；与 date-selector 的否决理由不冲突——否的是仪表盘周期控件，这是值输入 |
| file-type | 🟡 装饰性（低） | Upload/Import 菜单与拖放导入的文件图标；纯观感 |
| color-picker | ❌ 无场景 | 决策编辑器无颜色输入（主题走 token） |
| emoji-picker | ❌ 无场景 | — |
| signature-pad | ❌ 无场景 | — |

### data-grid 上游新能力（vendored 升级跟踪）

组件摘要新增：clipboard + **inline editing**、**tree rows**、**footer rows**、
**单 prop i18n 标签**。对照本仓：

- **i18n 单 prop** —— 与本仓 useT 词条体系直接对口，vendored 升级时可削自写标签接线；
- **footer rows** —— 触发制清单「data-grid 快照+footer」的技术前置已就绪；
- inline editing —— dt 有自有 blur-commit 单元编辑器（语义已立法），迁移无可见增益，
  观望（上游成熟 + dt 编辑语义复审时再评）；
- tree rows —— dt 无树行场景。

### premium blocks / 模板 / Motion Icons

- **ai-agents 组（18）**：触发制「AI copilot」项的现成 UI 基座——`ai-chat-2 Docked
  Assistant`（侧栏流式对话 + insert-into-draft，正对口表达式/规则建议插入编辑器）；
  `agent-activity-3 Run Step Trace`（逐步工具调用 + 延迟时间线）可作 simulator/Trust
  Chain trace 展示参照。触发条件 = verdict 线激活 AI copilot。
- **data-grid 组（42）**：整页 admin 表格区块，嵌入式编辑器无整页场景；唯一可借鉴
  形态 = editing 类的脏状态 Save/Discard 条（与 dt 单元 blur-commit 语义不同，不套用）。
- **模板（21，2026-11-25 补录）**：非 registry 安装物（Ultimate 许可、reui.io 页面下载），整页站定位，不适用组件库；最接近规则编辑器的 Flowly App 是完整 Next.js 应用，无嵌入面。
- **Motion Icons（667）**：维持不涉及——编辑器图标统一 lucide（#icons），混入 hover
  动效图标有风格一致性风险；除非未来节点卡 hover 专项另评。

### 覆盖快照更新（27 组件）

- 在用（较 09-26 新增确认）：code-block（REPL）、alert（InstanceEditor）、tree、
  timeline、frame、sortable——09-26「有落点待用 4」全部落地；
- 新增候选：cascader（有落点）、time-picker（低频）；
- 维持否决/无场景：autocomplete、date-selector、color-picker、emoji-picker、
  signature-pad、kanban/gantt/event-calendar/rating/phone-input/scrollspy、filters；
- data-grid：vendored 跟踪上游 i18n/footer 能力。
## 剩余清单（按价值排序）

| # | 区域 | 现状 | 可做 | 量级 | 触发条件 |
| --- | --- | --- | --- | --- | --- |
| ~~1~~ | ✅ 2026-09-30 收口：Step 1（monaco options + 工具栏组共享件）已落地（schema-editor-shared.tsx，净 -约 110 行）；Step 2 ListPanel 裁定不做（两面板结构性不同，强抽为过度抽象）——详见 [graph-panel-recon.md](./graph-panel-recon.md) §5 | 已完成 |
| 2 | ~~fields-reorder-dialog~~ | ✅ 2026-09-26 完成（sortable vendored，176→88 行） | — | — | — |
| ~~3~~ | ~~function 调试器搜索过滤 + hover 复制~~ | ✅ 2026-09-29 随 1.6.0 落地（W1-B：日志过滤 + hover 复制）；日志级别类型化需 WASM 侧拦截，另行评估 | 已完成 |
| ~~4~~ | ✅ 2026-09-30 落地：SettingsFrame spacing=xs + FramePanel gap 收紧 + 双宿主头部/间距统一 + DiffCodeEditor 内联样式收编共享常量 + 冗余 Space/标签大小写规范化 | 已完成 |
| ~~5~~ | ✅ 2026-09-30 随 1.20.0：**tree**（目录树 catalog-tree.tsx，点工具即插入）+ **timeline**（TrustChain 审计时间线）+ **code-block**（FunctionRepl renderResult JSON 高亮）三组件首次入链完成 | 已完成 |

## dt 换装解锁的增强候选（新功能，非优化）

| 候选 | 说明 | 量级 |
| --- | --- | --- |
| ~~列显隐菜单~~ | ✅ 2026-09-29 随 1.6.0 落地（W1-C：dt 列显隐菜单，data-grid-column-visibility 启用） | 已完成 |
| ~~大表虚拟化~~ | ✅ 2026-09-29 落地（jdm 9eb5aa7e 移植）：虚拟化下沉 DndRows 表体（virtual prop + 七纪律 + rAF 兜底重连），dt ≥100 行窗口化，scrollApiRef 双路径 | 已完成 |
| ~~cellSelection single 模式（A'）~~ | ✅ 2026-09-29 落地（jdm 2c48f461 移植）：受控 cellSelection 对桥接 cursor，键盘三分约定（plain/Ctrl/Alt），输入控件让位；Alt-only 收敛（⌘ 变体与边缘跳转撞车） | 已完成 |

## 维持否决清单（附理由，防止重复评估）

| 项 | 理由 |
| --- | --- |
| autocomplete（替换 op-dropdown） | 现有 kind 页签 + 图标网格 + 搜索的富选择器是更好的设计，autocomplete 是降级 |
| date-selector（替换 value-inputs 日期输入） | 仪表盘周期控件（"近 7 天/本月"类），不是字段值日期输入 |
| timeline（simulator 运行历史） | 内核 simulator 只持有最后一次运行，无 history 面可改造——做历史属新功能决策 |
| kanban / gantt / event-calendar / rating / phone-input / scrollspy / filters | 规则编辑器无对应场景 |

## ReUI 组件覆盖快照（22 个免费组件）

- **在用 8**：data-grid 系（含 13 子模块，含 cell-selection / column-visibility）、badge、icon-tile、stepper、sortable、frame
- **有落点待用 4**：tree、timeline、sortable、frame
- **候选 4**：alert、icon-stack、number-field、code-block
- **vendored 全部启用（0 未启用）**：data-grid-cell-selection（A' 单格聚焦，2026-09-30 启用）、data-grid-column-visibility（列显隐，1.6.0 启用）
- **无场景/否决 10**：见上表
- 另有 premium blocks（整页区块）与 Motion Icons 产品线，本仓未涉及

相关：[reui-flow-integration-plan.md](../archive/plans/reui-flow-integration-plan.md) · [reui-flow-pilot.md](../archive/plans/reui-flow-pilot.md) ·
[dt-datagrid-retrofit-plan.md](./archive/plans/dt-datagrid-retrofit-plan.md)
