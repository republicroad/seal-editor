# Change Log

All notable changes to this project will be documented in this file.
See [Conventional Commits](https://conventionalcommits.org) for commit guidelines.

# [3.7.0](https://github.com/republicroad/seal-editor/compare/@republicroad/seal-editor@3.6.2...@republicroad/seal-editor@3.7.0) (2026-12-16)

verdict 3.6.2 生产走查转交：组件面板两 bug + 一需求（EXT 组末位「回看窗口」卡场景）。

### Bug Fixes

- **graph（P0）:** 组件面板平铺列表末卡滚动不可达——sticky 搜索框（`sticky top-0 z-[1]`）滚动到底时遮挡列表尾部，末位卡（EXT 组排最后）若高度 ≤ 搜索框则完全不可见（生产实测：EXT 组末卡只能靠搜索发现；助手侧 970/945 临界余量解释视口差异）。修=列表尾部加搜索框高度占位 sentinel（`h-10`），滚到底时末卡完全越过 sticky 区。附勘验口径澄清：用户侧 DOM「回看窗口」×2 非双实例——单卡内 name 与副标题同文本（搜索态 matchedKeywords 替换副标题后归 1），与「搜索态可达」现象自洽

### Features

- **graph（P1）:** 组件搜索匹配面三路——本地化词面 + 原始 `name` + `tools[].name`（verdict 需求：节点名是程序化引用锚，开发者按 tool name/英文名检索是合理路径；卡名 domain-neutral 改名后旧名认知靠英文匹配兜底）。tools 命中走高亮词条路径（卡面显示工具名徽标）；验收=搜 lookback/回看/bidegree 同命中回看窗口卡
- **graph（P2）:** 目录卡悬停显示全量工具名（`title` 原生提示，`·` 分隔）——卡名 domain-neutral 化后工具名是回忆/定位锚点，多算子合一卡的发现性依赖它

### Tests

- matchComponent 三路匹配 1 用例（name/tools 高亮/localized 并行/无 tools 回归锚）——kernel 733 绿 / appshell 249 绿

# [3.6.2](https://github.com/republicroad/seal-editor/compare/@republicroad/seal-editor@3.6.1...@republicroad/seal-editor@3.6.2) (2026-12-14)

verdict 3.6.1 生产走查三项（P0 编排阻塞 + P1 汉化收官 + P2 弹窗布局）。

### Bug Fixes

- **graph（P0）:** 落图去重名册改取 decisionGraph 模型层——3.6.1 名册取 `reactFlowInstance.getNodes()`，而真实 ReactFlow 内部节点的 `name` 不在顶层（在 `data.name`）→ 名册恒空 → `uniquifyNodeName` 静默失效（palette 拖放两同名节点→保存闸 422 生产实证）。`useNodeAdd` 与 `pasteNodes`（剪贴板路径同病）名册源与 `duplicateNodes` 统一为 store 模型层；use-node-add 测试改 store 驱动 + instance mock 按真实 RF 形状（data.name）构造——修正「测试绿生产红」失真
- **i18n（P1）:** 删除确认弹窗汉化收官——三处正文硬编码英文（节点卡/输入节点卡/多选 Del）接 `dg.node.deleteNodeConfirm`（确定删除节点「{{name}}」吗？）/`dg.node.deleteNodesConfirm`（确定删除 {{count}} 个节点吗？）；多选 Del 的 title `Delete nodes` 同步接 `dg.node.deleteNode`；ConfirmHost 默认按钮 fallback 走词典（`common.cancel` 取消 / `common.ok` 确定）
- **ui（P2）:** 确认弹窗满宽修复——AlertDialogContent 的 `data-[size=default]:sm:max-w-lg` 复合变体 Tailwind 不编译（DOM 有类名无规则 → `w-full` 满宽，1280 视口 ~1236px 实证）；改 JS 层条件拼静态类（`sm:max-w-lg` / size=sm `max-w-xs`），居中 + 适度宽度

### Tests

- use-node-add 7 用例重写为 store 驱动（名册源修正回归锚，kernel 732 绿 / appshell 249 绿）

# [3.6.1](https://github.com/republicroad/seal-editor/compare/@republicroad/seal-editor@3.6.0...@republicroad/seal-editor@3.6.1) (2026-12-14)

### Bug Fixes

- **graph:** 复制/粘贴/⌘D 缺省名唯一化——3.4.0 的落图去重只接了 palette 入口（`addNodeInner`），`pasteNodes` 与 `duplicateNodes`（⌘D）原 name 直拷——配 verdict 保存闸（422 DUPLICATE_NODE_NAMES）后复制同型节点即保存阻断（verdict 生产实测的编排阻塞根因）。抽公共 `uniquifyNodeName`（公开导出）三路径共用：palette/paste/⌘D 撞现有实例名回填最小未占用序号，批量复制增量递增（连续粘贴依次 输出节点 2/3）；序号空洞回填；语义与 3.4.0 一致（一次性落图行为、作者改名不联动）
- **i18n:** 「Graph」残字 ×2 清零——verdict 生产走查实证的 3.1.0 词条化漏网：聚焦页签条件名（`viewConfig?.enabled ? 'Nodes' : 'Graph'` → `dg.tab.nodes`/`dg.tab.graph` 词条）+ 仿真面板整图执行行标签（复用 `dg.tab.graph` 决策图）

### Tests

- uniquifyNodeName 3 用例（撞车递增增量回写/空洞回填/空名原样）+ duplicateNodes store 级用例（kernel 732 绿）

# [3.6.0](https://github.com/republicroad/seal-editor/compare/@republicroad/seal-editor@3.5.0...@republicroad/seal-editor@3.6.0) (2026-12-14)

verdict Phase 1 上游余项（搜索本地化名匹配 + xyflow aria 残余收口）。

### Features

- **graph:** 组件面板搜索匹配面纳入本地化名/描述——`matchComponent` 新增可选 `localized` 参数（`{ name, description }`，调用方经 resolver 传入），zh 界面输入审定中文名（决策表/表达式…）即可命中节点（verdict 生产实测：搜索仍匹配静态英文 displayName，zh 词面不可搜）；en 词面并行命中不回归（回归锚测试）
- **i18n:** xyflow `ariaLabelConfig` 残余两键收口——`edge.a11yDescription.default`（按回车或空格选中连线…）+ `controls.interactive.ariaLabel`（切换交互性）；至此 ariaLabelConfig 十键中六键汉化（controls 容器/三钮/minimap/node 两版/edge/interactive），`node.a11yDescription.ariaLiveMessage` 为 xyflow 运行时拼接无静态缺省（不可配词，保持内建）

### 待核复核（verdict 清单项）

- Enable graph / Mini Map：3.3.0 已键名归位 `dg.header.enableGraph`/`dg.minimap.label`（zh=启用决策图/小地图与审定一致）+ dist 在架可验
- 落图去重序号：3.4.0 已上架（useNodeAdd 回填空洞去重）——verdict 生产实测同名全畅通为 3.3.x caret 旧行为，升 ^3.6.0 即得

# [3.5.0](https://github.com/republicroad/seal-editor/compare/@republicroad/seal-editor@3.4.0...@republicroad/seal-editor@3.5.0) (2026-12-14)

图内节点名唯一性校验（zen-engine `$.nodes["节点名"]` 引用语义——节点名是程序化
引用锚，重名时同名引用取哪个节点属未定义行为）。A 层（落图缺省名去重）已随
3.4.0 上架，本版补 B/C/D 三层。

### Features

- **graph:** `detectDuplicateNames(graph)` 公开导出（宿主保存闸工具）——重名清单纯函数（`DuplicateNameEntry[]`：name/count/nodeIds）；语义=全图全节点类型（$ 引用不区分类型）+ trim 后精确匹配（大小写敏感跟随引擎原语义）+ 空名/纯空白跳过（未命名节点不可被 $ 引用）+ 节点 id 不参与（内核内部锚与作者引用锚两层分离）
- **graph:** 内置诊断新增 `DUPLICATE_NAMES` error 条目——每组重名一条，挂首个撞名节点（面板可点击跳转），实时非阻断；存量图重名经诊断显形（不做静默自动改名——改作者的命名是侵入），宿主可按清单走保存阻断
- **graph:** 重命名即校验——画布节点卡改名与图中其他节点重名时拒绝提交并提示（zh「节点名与「X」重复」/ en `Node name duplicates "X"`）；空名/纯空白维持放行

宿主接线（verdict 保存闸同形 NAMESPACE_FORBIDDEN）：保存前调 `detectDuplicateNames`，非空清单 → 409/422 带清单返回。

### Tests

- graph-diagnostics +7 用例：跨类型重名/多组成条/trim 匹配/大小写敏感/空名跳过/诊断集成/无重名回归锚（kernel 727 绿）

# [3.4.0](https://github.com/republicroad/seal-editor/compare/@republicroad/seal-editor@3.3.1...@republicroad/seal-editor@3.4.0) (2026-12-14)

核心节点落图缺省实例名：zh 化 + 同名去重序号（verdict 生产实测裁定：zh 界面缺省
名硬编码英文与中文徽标混排；多 outputNode 落图缺省名全部相同无法区分）。

### Features

- **graph:** `GenerateNodeParams` 新增可选 `translate` 字段（公开类型 `Translate` 同步导出；宿主 spec 实现零破坏）——六个核心节点 generateNode 缺省实例名走 t()：zh=输入节点/输出节点/决策表/表达式/函数/条件分支（与徽标 3.3.1 实视修订同词根）；en=Request/Response/Decision table/Expression/Function/Switch。**en 侧实例名变化**：旧 `request`/`response`/`expression<N>` 字面 → 词典名（首字母大写）；仅新落图受影响，存量图零影响
- **graph:** 落图缺省名去重——与画布现有实例名撞车时回填最小未占用序号（输出节点 / 输出节点 2 / 输出节点 3…；序号空洞回填）。序号是一次性落图行为：作者重命名与删除不做联动维护（名字是纯展示标签）；重命名过的节点名参与撞车检测（防重名）。旧 `<type><index>` 后缀模式（expression1…）由去重逻辑接管唯一性；en 去重同效（Request 2——上游裁定）
- **hooks:** useNodeAdd 单一入口（palette 拖放/⌘K/连线释放）注入 translate + 去重块（onNodeAdd 之前——宿主钩子拿到已去重名，可再覆盖）

### Tests

- use-node-add 去重 7 用例：zh 空画布/连落三输出（2/3 序号）/序号回填空洞/作者改名撞车/输入节点/四节点抽查/en 同效（Request 2）

宿主影响：不传 translate 的 generateNode 调用回落旧字面（零破坏）；引用落图缺省名的宿主测试若断言 `request`/`expression<N>` 需按新词典名更新。

# [3.3.1](https://github.com/republicroad/seal-editor/compare/@republicroad/seal-editor@3.3.0...@republicroad/seal-editor@3.3.1) (2026-12-14)

### Bug Fixes

- **i18n:** 节点名词条实视修订（用户看板实视裁定，对称两处）——`dg.node.request.name` zh「输入」→「**输入节点**」、`dg.node.response.name` zh「输出」→「**输出节点**」（原词太泛，与画布实例名易混；对称裁定经用户确认）。影响面=组件面板卡名/画布节点 type 徽标/配置面板标题；en 不动（Request/Response）

# [3.3.0](https://github.com/republicroad/seal-editor/compare/@republicroad/seal-editor@3.2.0...@republicroad/seal-editor@3.3.0) (2026-12-14)

内置节点汉化（verdict 用户终审定稿·21 键）：一处键三处生效（组件面板卡/画布节点卡/
配置面板标题，⌘K 第四处同享）。

### Features

- **i18n:** A 组核心节点 12 键 `dg.node.{request,response,decisionTable,expression,function,switch}.{name,desc}`——zh 审定译文：输入/输出/决策表/表达式/函数/条件分支（desc：提供输入上下文/输出结果/规则表格/字段映射/JavaScript 函数/按条件路由）；en 收英文原文
- **i18n:** B 组页签与头部 3 键——`dg.tab.graph` zh「图」→「决策图」；`dg.header.moreOptions`/`dg.header.enableGraph` 新键（旧 `shell.moreOptions`[死键]/`shell.enableGraph` 删除）
- **i18n:** C 组缩放控制条 4 键 `dg.controls.{panel,zoomIn,zoomOut,fitView}`（画布工具/放大/缩小/适应视图）——旧 `dg.zoomIn/dg.zoomOut/dg.fitView` 删除
- **i18n:** D 组杂项 2 键——`dg.minimap.label`（小地图，旧 `dg.minimap` 删除）+ `dg.a11y.pressEnter`（按回车或空格选中）
- **graph:** xyflow 内建 aria 经 `ariaLabelConfig` 七键同源汉化（controls 容器/三钮/minimap/node.a11yDescription default+keyboardDisabled——pressEnter 长短两版同收审定简化译文）
- **spec:** `NodeSpecification` 新增可选 `displayNameKey`/`descriptionKey` 字段（MinimalNodeSpecification Pick 同步扩展）+ `resolveSpecificationDisplayName`/`resolveSpecificationShortDescription` 公开 resolver——custom 节点名=用户数据不译；静态英文值保留为回落

### Tests

- resolver 单测×2 + locale=zh-CN 组件渲染断言（六节点 name+desc 审定译文）+ en 缺省回归锚（新旧双 locale 快照口径）

宿主影响：引用旧键（`dg.zoom*`/`dg.minimap`/`shell.enableGraph`/`shell.moreOptions`）的 overrides 按 `dg.controls.*`/`dg.minimap.label`/`dg.header.*` 迁移。

# [3.2.0](https://github.com/republicroad/seal-editor/compare/@republicroad/seal-editor@3.1.1...@republicroad/seal-editor@3.2.0) (2026-12-13)

批 6 画布交互增量（业界画布决策流走查低垂果实）。

### Features

- **graph:** 边重连——拖动已连边端点改接新目标（xyflow `edgesReconnectable` 内建交互，仅可编辑态开放）；`reconnectEdge` store 动作走 pushUndo 四件套（可撤销 + 模型/RF 视图双写 + onChange 通知宿主）
- **graph:** 拖动对齐参考线（smart guides）——拖动节点与相邻节点 8 向对齐（左/中/右 × 上/中/下，阈值 5px）命中显示主题色参考线并吸附；多选拖动全体平移同 delta；拖动结束清线；提交语义不变（pushUndo/onChange 走原路）

# [3.1.1](https://github.com/republicroad/seal-editor/compare/@republicroad/seal-editor@3.1.0...@republicroad/seal-editor@3.1.1) (2026-12-13)

### Bug Fixes

- **i18n:** 补 `vh.retention.pinnedForever` / `vh.retention.manualKeep` 词条进发布词典——3.1.0 的 npm 包构建早于词条提交（appshell 3.2.2 的 retention 徽标文案经运行时 t() 查词典，kernel 3.1.0 词典缺键时 fallback 显示键名；verdict 升 3.1.1 后徽标正常显示「永久保留/手动保留」）

# [3.1.0](https://github.com/republicroad/seal-editor/compare/@republicroad/seal-editor@3.0.0...@republicroad/seal-editor@3.1.0) (2026-12-13)

批 6（verdict 3.0.x 走查交接）：画布控件汉化 + 布局覆盖修复。

### Bug Fixes

- **graph:** MiniMap 移至 bottom-right——与 Controls（bottom-left）同锚叠放致控制条五钮全部不可点（verdict 生产实测 elementFromPoint 命中 minimap-svg）；验收口径=控制条各按钮 elementFromPoint 全命中本身

### Features

- **graph:** 缩放控制条 aria 汉化——放大/缩小/适应视图三钮自渲染（aria 走 i18n；xyflow 内建钮 aria 为英文硬编码）+ MiniMap ariaLabel
- **graph:** Components 面板与画布页签文案词条化——「组件（拖拽到画布）/搜索组件.../节点/图」

# [3.0.0](https://github.com/republicroad/seal-editor/compare/@republicroad/seal-editor@2.9.3...@republicroad/seal-editor@3.0.0) (2026-12-12)

verdict-022 执行件：UDF 万能容器退役（3.0 窗口首个 BREAKING——GA 前不可逆拆除窗口，论证与普查见 verdict ADR-022 及其勘误版）。

### ⚠ BREAKING Changes

- **cf:** `resolveFunctionScope` legacy 分支退役——`kind:"UDF"` 与一切未命中 namespace 的 kind 走统一 free 降级（全函数可选 + orphanKind 标记 + 面板离线提示）；`LEGACY_CUSTOM_FUNCTION_KIND` 常量删除；`FunctionScopeMode` 收口为 `'scoped' | 'free'`（'legacy' 移除）
- **cf:** 专用节点族缩编——roster（kind:"roster"，从未承担职责：verdict-009→010 取代链）与 current_date（引擎侧 retired-operators 已按可重放原则退役）拆除

### Features

- **graph:** `runInstanceHandler` / `locale` 透传口已随 2.6.0/2.9.0 上架（本版无新增 API——纯拆除收敛）

宿主迁移：不引用被删符号的宿主零代码迁移；引用 `FunctionScopeMode`/legacy 分支的宿主按收口类型更新。

# [2.9.3](https://github.com/republicroad/seal-editor/compare/@republicroad/seal-editor@2.9.2...@republicroad/seal-editor@2.9.3) (2026-12-11)

verdict 需求：CF 实例面板参数标签 title 感知（一行级 patch）。

### Bug Fixes

- **cf:** 参数标签 title 感知——参数区行与 run-gate 面板的标签主文案 `name`（kwarg 键名）→ `title || name`（工具 schema 的 parameters.properties[].title，中文 title 数据侧全量流通）；title 缺省回退键名向后兼容；键名保留可见性（hover tooltip 显示真实 kwarg 键——作者写 $call kwargs 时需要）

# [2.9.2](https://github.com/republicroad/seal-editor/compare/@republicroad/seal-editor@2.9.1...@republicroad/seal-editor@2.9.2) (2026-12-11)

### Bug Fixes

- **graph:** inputNode 未命名字段草稿态显眼化（verdict 验收反馈）——新增未命名字段行由斜体灰字（视觉淹没）升级为业界草稿态惯例：**虚线琥珀边 + 浅琥珀底**（行容器，选中态优先）+ 占位名琥珀色（data-testid=field-unnamed）；对照 Notion 新行/VS Code 新建文件/Airtable 草稿行的草稿语言

# [2.9.1](https://github.com/republicroad/seal-editor/compare/@republicroad/seal-editor@2.9.0...@republicroad/seal-editor@2.9.1) (2026-12-11)

### Bug Fixes

- **graph:** inputNode 用例数据（examples）删除钮死钮——删除钮被 Popconfirm（第二层浮层）包裹，点击时缺 stopPropagation 致行 onClick 冒泡关闭下拉，Popconfirm 锚随下拉卸载 → 确认框永不出现 → 删除永不发生（嵌套浮层互斥；Add data 死钮同族第二例）。修=直删（去 Popconfirm + stopPropagation 防行选择）——examples 删除危险度低（Request JSON 可重建 + undo 可回）

# [2.9.0](https://github.com/republicroad/seal-editor/compare/@republicroad/seal-editor@2.8.0...@republicroad/seal-editor@2.9.0) (2026-12-10)

verdict 提案：SkinnedDecisionGraph locale 透传（编辑器界面汉化通路）——kernel 配套透传口。

### Features

- **graph:** `DecisionGraph` 增 `locale?: string`（BCP 47 tag）——透传内嵌 JdmConfigProvider 驱动编辑器界面文案；`locale` 与 theme/seeds 同为内嵌 Provider 触发条件（kernel 内嵌 Provider 缺省 'en' 会覆盖外层 Provider 的 locale——appshell 纯管道 patch 无效，须 kernel 配套，故双包同发）；未传 = 'en' 现状向后兼容

# [2.8.0](https://github.com/republicroad/seal-editor/compare/@republicroad/seal-editor@2.7.0...@republicroad/seal-editor@2.8.0) (2026-12-10)

批 4：决策表/表达式节点卡行级 diff 徽标（2026-11-25 勘定修正的落地——渲染与数据层均已备，本批为消费接线）。

### Features

- **graph:** 节点卡行级 diff 徽标——Decision Table / Expression 节点卡在 diffBaseline 模式下显示 `+新增 ~修改 -删除` 行计数徽标（数据源：`getDiffContent` 的 rules/expressions 行级 `_diff.status`，`useNodeDiff` 读取）；此前 diff 信息只在检查器/表格内，画布上不可见

# [2.7.0](https://github.com/republicroad/seal-editor/compare/@republicroad/seal-editor@2.6.0...@republicroad/seal-editor@2.7.0) (2026-12-09)

customFunctions 特性族批 3 续（run-gate 补参面板 + 行内上游引用 chips）。

### Features

- **cf:** run-gate 补参面板——「Run instance」点击时缺值必填 → 弹「Run with inputs」面板：缺参清单 + 类型感知控件（string/number 输入、boolean 开关）+ 上游输出字段 chips（点击写 reference 信封，动态解析非快照）；确认后**持久写回 kwargs**（一次 undo 会话）并自动开始试跑。Run 钮改恒可点（缺参引导进面板，替代禁用死路）
- **cf:** 行内上游引用 chips——缺值必填参数行下方内联上游输出字段 chips（点击写 reference），免滚动到 Reference sources 区

# [2.6.0](https://github.com/republicroad/seal-editor/compare/@republicroad/seal-editor@2.5.1...@republicroad/seal-editor@2.6.0) (2026-12-09)

customFunctions 特性族批 3 v1（单实例试跑——n8n "Test step" 形态；子链截断执行待引擎勘定后升级，见 roadmap 批 3 勘定修正）。

### Features

- **cf:** 单实例试跑（Function 实例详情头部「Run instance」钮）——v1 全图执行 + 按实例 key 聚焦回显：结果就地显示于实例编辑器（instance run 来源标记 + 时间戳 + error 红显），不写回 simulator（不污染全图 Runs 历史）；必填缺参时按钮禁用 + tooltip 缺参计数（联动参数区红显）
- **graph:** `runInstanceHandler` prop——执行通道沿 customFunctions 同款链下传（DecisionGraph → Wrapper → TabContents → CustomFunctionTable）；appshell SkinnedDecisionGraph 经 restProps 自动透传，宿主可用 `createExecuteSimulate` 组装传入

# [2.5.1](https://github.com/republicroad/seal-editor/compare/@republicroad/seal-editor@2.5.0...@republicroad/seal-editor@2.5.1) (2026-12-09)

### Bug Fixes

- **cf:** 函数下拉签名预览撑爆页面——2.5.0 cf-3 的长签名文本把 Select popup 撑到内容宽度，fixed Positioner 无 max-width 约束 → 超视口宽 → 页面横向溢出（左侧 dock 被挤出视口）。修两层：ui/select Popup 加 `max-w-(--available-width)`（结构性，所有 Select 下拉永不超视口）；签名预览容器 max-w-[420px] + 签名行 truncate

# [2.5.0](https://github.com/republicroad/seal-editor/compare/@republicroad/seal-editor@2.4.0...@republicroad/seal-editor@2.5.0) (2026-12-09)

customFunctions 特性族批 2（参数值生命周期：红显/预填/签名预览/drift 修复/切函数智能保留——用户全项裁断）。

### Features

- **cf:** 行级必填红显——required 且无值的参数行红显（data-missing-required）+ 参数区头部缺参计数；此前只有 drift 计数、缺哪行要逐行扫
- **cf:** schema default 预填——新增实例按 properties[].default 自动填充 kwargs（ComfyUI 惯例）
- **cf:** 函数选项签名预览——下拉项两行（函数名 + 参数类型签名摘要 + description 截断）
- **cf:** drift 一键修复（n8n Fix up 形态，补值策略用户裁定）——「按当前签名修复」钮：missing 补 schema default（无则补类型缺省值 string→空串/number→0/boolean→false/object→{}/array→[]），unrecognized 孤儿清除；一次实例更新（undo 可回）+ 修复计数提示
- **cf:** 切函数智能保留（用户裁定语义）——切换函数时同名且同类型参数保留，其余丢弃 + 保留/丢弃计数提示；替换原 kwargs 全清

# [2.4.0](https://github.com/republicroad/seal-editor/compare/@republicroad/seal-editor@2.3.1...@republicroad/seal-editor@2.4.0) (2026-12-09)

customFunctions 特性族批 1（契约防坑 + 实例管理，verdict 提案 upstream-seal-editor-custom-functions-contract.md O1-O5 采纳 + 实例复制）。

### Features

- **cf:** customFunctions 契约类型化（O1）——导出 `CustomFunctionNamespace` / `CustomFunctionTool` / `CustomFunctionDefinition`，替换目录解析三处 `any`；`parameters` 细化为 JSON Schema 形态（properties/required）；d.ts 注明与 customNodes 的关系（同端点异形态不可混用）
- **cf:** 形态告警（O3 dev warn）——条目缺 tools 静默贡献 0 条曾是集成静默坑（宿主 customNodes 形态误传），dev 模式一次性区分三种空态归因（prop 未传 / 空数组 / 条目缺 tools）
- **cf:** 空态文案区分（O4）——InstanceEditor「目录未提供」与「已提供但空/形态错」文案分离（`FunctionScope.catalogProvided` 信号）
- **cf:** `customFunctionsFromNamespaces(namespaces)` 派生助手（O5）——宿主从 schema 端点原始返回直接构造合法目录（裁剪 name 非法条目）
- **cf:** 实例复制——InstanceEditor 行 hover duplicate 钮：深拷贝 kwargs/dependsOn，key 自动去重后缀（`-copy` / `-copy-2`），选中新副本，key 冲突由重复检测兜底

### Documentation

- README 增「Host catalogs: customNodes vs customFunctions」节（对照表 + 正确形态 JSON + 空态归因说明）

# [2.3.1](https://github.com/republicroad/seal-editor/compare/@republicroad/seal-editor@2.3.0...@republicroad/seal-editor@2.3.1) (2026-12-09)

### Bug Fixes

- **theme:** 岛根补 `position: relative`——浮层 portal 挂岛后 offsetParent 漂移（2.3.0 伴生回归）：`.seal-root` 无 position 声明（非 positioned），floating-ui absolute 的坐标基准（portal 容器须 positioned 的契约）被宿主布局的 positioned/transformed 祖先劫持——verdict 函数下拉远飘到描述文字上方实证；修=岛根 relative（浮层 offsetParent 恒为岛根，任意宿主布局免疫），relative + z-auto 不建层叠上下文，z 阶梯不受影响；回归钉=theme-chrome 断言 tokens.css 源含声明

# [2.3.0](https://github.com/republicroad/seal-editor/compare/@republicroad/seal-editor@2.2.1...@republicroad/seal-editor@2.3.0) (2026-11-09)

navbar-5 默认头部批内核配套 + 浮层透明系统性修复（appshell 侧随 seal-appshell 2.3.0）。

### Features

- **graph:** `DecisionGraphType` 增 `enabled?: boolean` 文档级启用开关——appshell 默认头部 Active Switch 的载体；引擎忽略、语义由宿主解释（如触发面启用/停用）；serde 容忍额外根键，缺省视为启用
- **simulator:** `resolveSimulatorInput(graph)` 导出——单击直跑输入解析：第一个 inputNode 的契约示例集第一条（复用 Fixtures 面板同款预处理管线：默认值合并 + datetime 归一）；无 inputNode / 无 examples 回落空 `{}`（MISSING_INPUT 诊断语义，trace 仍显示结构命中）
- **theme:** `useSealPortalContainer` 导出——宿主/appshell 浮层 portal 挂岛容器的共用出口（undefined 回落 body 兼容无岛宿主）

### Bug Fixes

- **theme:** 岛容器解析兼容自持岛根形态——M2 后内嵌 `JdmConfigProvider` 在岛根之外（`Provider > .seal-root` 结构），anchor `closest('.seal-root')` 向上解析永失败，`SealContainerProvider` 发布 `undefined` 致所有浮层 portal 落 body 岛外无 token（`bg-popover` 透明——portal 落 body 第三度变体）；修=closest 失败回落 anchor 兄弟子树向下找首个 `.seal-root`（宿主岛形态行为不变）

# [2.2.1](https://github.com/republicroad/seal-editor/compare/@republicroad/seal-editor@2.2.0...@republicroad/seal-editor@2.2.1) (2026-10-31)

### Bug Fixes

- **theme:** 自持岛根补 `h-full`——2.2.0 的自持岛根 div 无高度声明，`.seal-dg` 的 `height: 100%` 链断在无高度父级，编辑器撑高越界、侧栏面板跌破视口（上游 e2e dock 探针 CI 逮到；verdict 宿主静态核实同缺陷并以 `.seal-root .seal-root { height: 100% }` 宿主桥过渡，本笔上游根治后宿主可撤桥）

# [2.2.0](https://github.com/republicroad/seal-editor/compare/@republicroad/seal-editor@2.1.0...@republicroad/seal-editor@2.2.0) (2026-10-31)

主题装配正道化收官（ADR-025 M2 自持岛根 / M4 appshell 显式下传；verdict 明暗验收后续）。

### Features

- **theme:** 自持岛根（ADR-025 M2）——DecisionGraph 自渲染 `.seal-root` 根元素（`data-mode` 随 `theme.mode`；未传=继承最近祖先 `[data-mode]` 作用域，两者皆无回落基础亮色），宿主不再需要提供岛根 div/类名；透明表面透宿主底、data-mode 双写抖动等问题结构性消失
- **graph:** theme 透传口增 `seeds`——皮肤种子随透传进内核作用域（verdict 提案二追加），宿主免外包 Provider 即得完整品牌派生（seeds/token）；appshell restProps 自动透传
- **storybook:** 装饰器 html `color-scheme` 随明暗（页面滚动条暗模式适配，verdict 验收反馈）

# [2.1.0](https://github.com/republicroad/seal-editor/compare/@republicroad/seal-editor@2.0.1...@republicroad/seal-editor@2.1.0) (2026-10-31)

主题自适应三件套（ADR-025 M1 起步 + verdict 宿主明暗排查收官）。

### Features

- **graph:** theme 透传口（ADR-025 M1 / verdict 提案二采纳）——DecisionGraph 增 `theme?: ThemeConfig`：宿主传模式时条件内嵌 chrome=false 的 JdmConfigProvider（ThemeModeContext/token 注入/data-mode 写入；Toaster/ConfirmHost 归外层单源防双挂），未传=零改动；落地后 verdict 可撤外部兜底 Provider
- **theme:** 岛根声明 `color-scheme`（light/dark 随 data-mode）——原生滚动条/表单控件自动跟随色彩模式（Components 面板暗模式亮白滚动条修复）
- **theme:** monaco 包装器统一主题解析——Editor/DiffEditor 未显式传 theme 时按 ThemeModeContext 自适应（dark=vs-dark），消费方无需各自接线；显式传值保持覆盖能力

# [2.0.1](https://github.com/republicroad/seal-editor/compare/@republicroad/seal-editor@2.0.0...@republicroad/seal-editor@2.0.1) (2026-10-31)

### Bug Fixes

- **theme:** graph 布局层背景硬编码 `bg-white` 改随 token（`bg-background`）——verdict 宿主明亮模式排查定位：该层白底不随 data-mode 翻转，暗色主题下透出白底浅字不可读（宿主 styles.css 已 host-side 防御，本笔上游根治，宿主可撤防御补丁）。另 expression 节点行内预览的 `[&_.seal-ce-preview]:bg-white` 保持不动（代码块预览语义底色，非主题面）

# [2.0.0](https://github.com/republicroad/seal-editor/compare/@republicroad/seal-editor@1.45.0...@republicroad/seal-editor@2.0.0) (2026-10-30)

2.0 破坏性窗口收官：LEGACY 退役 / functionLibraries 语义裁断 A / props 终清 / UI 前沿对齐（verdict 宿主提案全项）/ 验收三轮修复。

### Breaking Changes

- **theme:** LEGACY token 退役——tokens 仅存 `.seal-root` 岛作用域，未挂岛页面无样式且 provider 输出迁移告警；kernel 入口迁移告警移除；guard strict 禁令启用（`:root:not(:has(` 接管选择器回归即红）
- **graph:** functionLibraries 语义收束——无注入=不显示 Libraries 页签，Dg 内置缺省目录撤销（verdict 裁断 A：表达不了的状态不伪装成缺省）
- **primitives:** 归档 prop 桶类型签名删除——popover defaultOpen/title/destroyTooltipOnHide/arrow、date-picker variant/format、tabs type、dropdown arrow/destroyPopupOnHide/transitionName、modal maskClosable/getContainer、switch checkedChildren 族（此前均为静默 no-op）
- **dt:** DecisionTableProps 移除 mountDialogsOnBody——dt 对话框容器恒走 ISLAND portal（`.seal-root`）
- **graph:** DecisionGraphStoreType actions 新增 resetHistory 必选成员——宿主切换模型/恢复历史版本时调用清 undo 栈（受控回声不清栈）

### Features

- **graph:** diff 独立入口（P1-4）——`diffBaseline` 投影门（缺省传基线即对比，1.x 兼容）+ 画布浮动条对比开关，与版本历史恢复流解耦
- **graph:** 聚焦模式（P1-5，Figma ⌘\ 形态）——侧栏/页签条/面板卸载画布独占，⌘\ 切换、Esc 退出（对话框/调色板在场让路），画布右上退出浮标
- **graph:** parameterOptions 动态参数选项——命中参数的字面量输入渲染可搜索下拉（键=定位两级解析 `${nodeId}/${param}` → `${tool}/${param}`；verdict value_list 名单场景），无选项回退自由文本零破坏
- **graph:** 注释框文本编辑进 undo 栈——首个变更捕获编辑前态，500ms 会话窗合并（P0-1 规格「增删改」补口）
- **graph:** 画布左上浮动工具条终态——历史｜整理｜模式开关三组分隔（undo/redo/auto-layout/对齐网格/画布锁/吸附 + ⋯ 对比开关）；侧栏单列=⇅ 导入导出首格 + 面板导航
- **primitives:** DiffRadio 切分段控件形态 + 选中段主色着染（Figma/Linear 检查器惯例，未选项对比度修复）

### Bug Fixes

- **primitives:** 删除确认弹窗双渲染——AppProvider 内嵌 ConfirmHost 与 theme.tsx 宿主对同一 confirmState 双订阅恒出两窗；宿主单源化回岛内子树
- **ui:** Dialog portal container 被 props 展开覆盖回 body（岛部署下弹窗透明）——`container ?? sealContainer`，全体 dialog 消费者受益
- **graph:** EMPTY_EXPRESSION 误报——按表达式节点真实内容形状校验（`expressions` 多行数组，行字段=`value`；无行/全空行=空），兼容 legacy 单字符串
- **graph:** inputNode 工具条 Add data 无响应——examples 分支漏传 onAddSource；SchemaToolbarActionsProps 改 tab 判别联合防复发
- **graph:** 对齐网格三写补齐——RF 视图同步/宿主 onChange/undo 进栈（原实现只写模型态=画布不动且宿主失聩）
- **graph:** simulator 抽屉左偏移随侧栏可见性自适应（hideLeftToolbar 形态回收 48px 死空白）
- **graph:** 聚焦模式 Esc 双守卫（defaultPrevented 早退 + 对话框/调色板在场让路）

# [1.45.0](https://github.com/republicroad/seal-editor/compare/@republicroad/seal-editor@1.44.0...@republicroad/seal-editor@1.45.0) (2026-10-29)

### Features

- **graph:** undo/redo 全操作栈（P0-1）——⌘Z/⌘⇧Z（Win Ctrl+Z/Ctrl+Shift+Z/Ctrl+Y）+ 工具条按钮；覆盖节点增删移/连线增删/参数与表达式提交/重命名/注释框；拖拽全程合并一步、undo 保持选中且视口不跳、undo 产生状态即 dirty（宿主 autosave 联动）；新增 resetHistory 历史边界动作（宿主切换模型/恢复历史版本时调用，受控回声不清栈）。BREAKING：DecisionGraphStoreType actions 新增 resetHistory 必选成员
- **graph:** 校验面板产品化（P0-2）——内置校验器（悬空输入连线/空表达式 error + 决策表零规则 warning）+ 图变更 250ms 防抖 + 画布停靠诊断面板（行点击选中+定位高亮）+ `diagnostics` prop 宿主通道（appshell 透传，宿主喂配方域校验）+ 侧工具条错误计数徽标；表达式语法错归宿主校验通道（内核无 zen 解析器）
- **graph:** 快捷键帮助面板（P1-3）——非输入焦点 `?` 弹全量清单（平台感知 ⌘/Ctrl）；⌘C/⌘D/⌘V 补 Ctrl 等价（Windows 可用）
- **inspector:** 节点设置面板扁平化——SettingsFrame 平面分区 + Form.Item 标签弱化（业界检查器惯例：Figma/Unreal details panel）

### Bug Fixes

- **primitives:** 删除确认弹窗透明修复——ConfirmHost 移入 token 岛（SealContainerProvider 子树）；ui/dialog、ui/alert-dialog 增 container 透传
- **graph:** 节点「…」菜单不再连带打开设置面板（点击冒泡断链）
- **graph:** 设置面三合一——内联 Settings 面板退役，停靠 NodeInspector（flow-2 docked inspector）成为唯一设置面。BREAKING：DecisionNodeProps 移除 details/detailsOpen/detailsTitle/onDetailsClose（仅内部消费）
- **reui:** data-grid 列显隐菜单 onSelect 死代码清退（Radix 惯用法在 base-ui 静默失效 → 显式 closeOnClick={false}）
- **simulator:** 移除单跑 asOf 时钟注入。BREAKING：SimulatorRequestPanelProps onRun 载荷不再含 asOf（1.44.0 引入当版移除，无消费方）——架构裁定 verdict 定位实时决策引擎：状态算子时间恒为请求到达时刻、不暴露 eventTime/processingTime 概念对、对外仅决策历史查询；Run all fixtures asOf 保留（QA 内部通道）

# [1.44.0](https://github.com/republicroad/seal-editor/compare/@republicroad/seal-editor@1.43.0...@republicroad/seal-editor@1.44.0) (2026-10-28)

### Features

- **simulator:** asOf 时钟注入（单跑通道）——工具条时钟选择器（清空=实时），CONTRACT onRun 载荷加可选 asOf；时序算子（trailing/velocity）调试解锁任意历史时点（verdict 侧 simulateHandler 适配 ExecContext.eventTime）
- **fixtures:** 深链/调试装载状态过期检查器——Run all 报告落库带图指纹，图在运行后已编辑时显示琥珀横幅（报告可能过期建议重跑）；调试深链复现运行时点状态显式可见
- **primitives:** DatePicker 增 showTime（datetime-local）

# [1.43.0](https://github.com/republicroad/seal-editor/compare/@republicroad/seal-editor@1.42.0...@republicroad/seal-editor@1.43.0) (2026-10-28)

### Features

- **monaco:** kernel monaco 本地加载（CDN 废黜）——configureMonaco 三级装配序列（宿主全局注入 > 宿主自配声明 > 动态 peer 导入零 dist 增量）+ helpers/monaco-editor.tsx 门控包装（七挂载文件导入改道）；worker 归宿主装配（Self-hosting 既有路径）
- **graph:** 表达式行选中框占满单元格（Key/Expression 格满格）
- **icons:** 图标终态=全量 lucide（reui icon 试点收尾，fill/stroke 混搭清零；新增图标先进 lucide/缺口 Tabler 借骨架规则入档）

### Bug Fixes

- **primitives:** antd 语义接线清欠——Dropdown placement/overlayStyle 接线（节点菜单 minWidth 恢复）+ Modal okButtonProps（danger 删除确认红色语义）/closable（Excel 弹窗关闭钮）/bodyStyle 接线
- **code-block:** shiki 语言白名单裁剪 29→4（tarball -2.7MB 死重；未知语言优雅降级纯文本）
- **expression:** 行选中框右侧空白修复（Dropdown 数组 children 收缩包装，满格 239/240px）
- **types:** 1.42.0 Validate 三红清欠（契约 expectation 判别联合 cast/stories 缺 prop/updateNode return draft）

# [1.42.0](https://github.com/republicroad/seal-editor/compare/@republicroad/seal-editor@1.41.0...@republicroad/seal-editor@1.42.0) (2026-10-27)

### Features

- **graph:** 执行内联回显全链——节点 run strip 输出摘要（截断 JSON+点击复制）、执行链路着色（dashdraw 四拍渐停+非路径边淡化+未经过节点置灰）、边数据探针（hover 执行边显示源节点输出）、流动每次 Run 重启（flowEpoch）、prefers-reduced-motion 全局尊重
- **graph:** 图可读性工程——图级注释框（annotations 随图持久化+便签节点+拖拽缩放+工具栏按钮）+ 拖线悬空释放原地节点搜索菜单（选中建节点并连线回源）
- **graph:** simulator 存为新用例（Postman "Save as example" 捕获范式）——当前输入一键追加为新示例并绑定切换，戳当前 schema 指纹
- **graph:** simulator 运行对比视图——Runs 时间线 A/B 标记，命中路径 diff（节点集差+规则行差）+ 输出对照
- **graph:** Run all 分层断言——用例期望（deep/path/expression，CONTRACT §10 serializable 子集）入契约全链保真，Run 报告 pin/清除期望，冒烟/断言通过分家（外部状态 UDF 幂等边界显式可见）
- **graph:** input 节点示例体系——Design 字段树行悬停操作（加子字段/删除）+ 树行内联样例值 + 示例逐项改名 + Schema 一键生成骨架（补缺不覆写）+ 示例列表单一派生入口（example-sources.ts）+ 树选中字段→Example 编辑器滚动定位与值高亮
- **graph:** input 入参规格统一——全部故事图 input 节点共享 inputNodeSpecContent（schema 类型契约+3 组示例数据）
- **graph:** simulator 条件级解释点标可读性——no-hit 红点+悬停 tooltip（字段值·表达式⇒布尔，reference_map+wasm 逐格求值）
- **kernel:** 服务端仿真核心——createRemoteSimulate 传输工厂（baseUrl 注入零硬编码，服务不可达回落离线 demo）
- **kernel:** simulatorExampleBinding 绑定身份 sourceIndex→exampleId（契约稳定 id，删除/重排示例不再错位，失配自愈重绑）
- **kernel:** input 节点新增字段 UX——树行占位名+自动选中+Key 自动聚焦+折叠父级自动展开

### Bug Fixes

- **graph:** simulator 示例绑定双写乒乓死循环根治（Maximum update depth exceeded）——两侧守卫收窄为 nodeId+exampleId，sourceName 展示缓存不参战
- **graph:** Examples 下拉被 simulator 抽屉盖住——手写下拉升 z-40/z-50（z 阶梯裁定）
- **primitives:** popover dev 告警移出渲染体（react-compiler 纯度）
- **kernel:** input 节点新增字段左栏树不可见（占位名+自动选中修复）

# [1.41.0](https://github.com/republicroad/seal-editor/compare/@republicroad/seal-editor@1.40.0...@republicroad/seal-editor@1.41.0) (2026-10-25)

### Bug Fixes

- **primitives:** 死 prop sweep——popover placement 接线修复（antd 语义→Base UI side/align 映射，bottomLeft 等此前被静默丢弃）+ disabled 守卫 + 非 click trigger 开发告警；select 死类型成员 needConfirm 删除；date-picker/switch/tabs antd-ism 归档注释（挂 2.0 视需求）

# [1.40.0](https://github.com/republicroad/seal-editor/compare/@republicroad/seal-editor@1.39.0...@republicroad/seal-editor@1.40.0) (2026-10-25)

### Features

- **kernel:** dt 死行检测——Run all 报告行级命中对偶：从未被命中的行琥珀点标（行头）+ Run 命中统计条死行计数
- **graph:** ⌘K 补完——分组标题行渲染 + fuzzy 子序列匹配（缩写检索：cw→Cart Weight）

# [1.39.0](https://github.com/republicroad/seal-editor/compare/@republicroad/seal-editor@1.38.0...@republicroad/seal-editor@1.39.0) (2026-10-25)

### Features

- **kernel:** dt 即时求值徽章（A3 一期）——simulator trace 全量命中投影（选中行强高亮不变，其余命中行淡染+行头点标）+ 状态面三态（结构变更挂起/大表降级/active）+ 参数变更防抖 400ms 复跑 simulator（执行权威单源）
- **graph:** 画布锁 + 对齐网格 + 吸附开关（flow-1 形态参照）——画布锁切拖拽/连线/重连三闸；对齐动作全量节点取整 5px snapGrid；吸附常开缺省改 store 可切

# [1.38.0](https://github.com/republicroad/seal-editor/compare/@republicroad/seal-editor@1.37.0...@republicroad/seal-editor@1.38.0) (2026-10-25)

### Bug Fixes

- **ui:** Map Excel 弹层矮视口 footer 与 Preview 重合——Modal footer 加顶部分隔线（全 Modal 普适）+ 对话框压缩固定开销（body 滚动区 60→95px）+ Preview 高度 240→180

### Features

- **graph:** ⌘K 调色板二期——↑↓ 高亮导航（自管 activeIndex + scrollIntoView 跟随 + Enter 提交高亮项）+ recent 命令上浮（localStorage 去重 cap3，仅空 query 生效）
- **graph:** $call 实例编辑器 documentationUrl 文档入口（ADR-024 开放问题收口）+ i18n 双语词条

# [1.37.0](https://github.com/republicroad/seal-editor/compare/@republicroad/seal-editor@1.36.0...@republicroad/seal-editor@1.37.0) (2026-10-24)

### Bug Fixes

- **data-grid:** headerSticky 下抑制表体垫片——空 h-2 spacer 躺在半透明 sticky 表头下方露成 8px 间隙（dt rowBorder:false + headerSticky 形态）；四表体变体调用点同修
- **ui:** 浮层 Positioner 统一 z-50——Base UI Positioner 以 transform 定位自建层叠上下文，Popup 上的 z 出不去（名义 50 实际 0），sticky 表头 z-40 压住 dt 增列/字段编辑浮层；五件套缺省 z-50 + positionerClassName 逃生舱 + primitives overlayClassName 重路由（取代 7525fa04 的 Popup z-[60] 方案）
- **graph:** 命令面板透明与居中双修——Combobox Portal 补 container（缺省落 body 在 .seal-root 岛外 token 不达致背景透明）；DOM 锚包含块被 transform 祖先劫持随视图漂移，改 floating-ui 虚拟锚定 iframe 视口顶心；Positioner 补 z-50

### Features

- **graph:** 节点搜索默认在位——Components 面板搜索阈值口径从「仅自定义 >5」改为全量节点（核心 6 类 + 自定义），零自定义节点亦可用；口径取未过滤 innerGroups 防输入中途卸载

# [1.36.0](https://github.com/republicroad/seal-editor/compare/@republicroad/seal-editor@1.24.0...@republicroad/seal-editor@1.36.0) (2026-10-24)

### Bug Fixes

- **dropdown:** 菜单条目 onClick 接线——onSelect 是 Radix API，base-ui Menu.Item 只有 onClick（未识别 prop 落原生 select 事件，节点菜单 Documentation/Copy/Duplicate/Delete 全部静默失效）；附激活回归测试 ([b2c2715](https://github.com/republicroad/seal-editor/commit/b2c271594b77aa0d0f67c743cef5a987af4e226a))
- **dt:** 字段编辑浮层 z 提升至 sticky 表头之上——primitives Popover 补 overlayClassName 透传（此前声明未使用被静默丢弃）；field-edit-popover 挂 z-[60] 压过 headerSticky z-40 ([7525fa0](https://github.com/republicroad/seal-editor/commit/7525fa04e8b3e6db9212f89483917179b044ce60))
- **release:** 1.35.1——wrap 下沉 vite closeBundle 插件，修复发布产物漏层化（1.35.0 的 wrap 只链在 pnpm run build，prepublishOnly 裸构建覆盖；任一构建路径现均自动包裹） ([cda88d1](https://github.com/republicroad/seal-editor/commit/cda88d1d7d83a5c7c8e41e7adfd5fc7d5a7f5343))
- **seal-editor:** dg-infer 推理循环 return→continue——祖传空转修复（上游 jdm 同缺陷），inferTypes 首次真正执行 + 6 条行为守卫 ([bdaf403](https://github.com/republicroad/seal-editor/commit/bdaf403dec324e831761317ecbf9396ee7515bcd))
- **seal-editor:** primitives test 禁用 pointer-events 检查——CI Select 动画期 flake 根治 ([14b739c](https://github.com/republicroad/seal-editor/commit/14b739c9c12892e89932614788c2754f9a2cd3d8))
- **seal-editor:** Run 历史 story play 断言包 waitFor——点击展开异步渲染 ([447c511](https://github.com/republicroad/seal-editor/commit/447c5110eba52eb1f790354dd976f5034f4363cd))
- **seal-editor:** story snapshot 类型断言——Simulation 联合收窄（CI Type check） ([8f5ed81](https://github.com/republicroad/seal-editor/commit/8f5ed81c13002842b43366df205ba77c0c55a4de))
- **seal-editor:** story 补 waitFor 导入 ([e65dd22](https://github.com/republicroad/seal-editor/commit/e65dd228bff08258674d099412798bae421e6d46))
- **seal-editor:** 表达式补全源惰性取用——UDF schema 晚注入不再空手 ([b55c16b](https://github.com/republicroad/seal-editor/commit/b55c16ba92367f278afcb242facf19491e0760a5))
- **story:** auto-layout 布局稳定等待根治偶发红 + storybook monaco 同源静态化 ([342a881](https://github.com/republicroad/seal-editor/commit/342a88138c2b67a0f682c26ff283c4a2a5a5bb2c))

### Features

- **adr-023:** 包 CSS 嵌入隔离实施——D1 层化+守卫+D3 文档写受控+首方 ISLAND 挂载（预评审三处补充吸收） ([e7a9610](https://github.com/republicroad/seal-editor/commit/e7a96104721c127957bfe7a282d8b1536ab0bc03)), closes [#5](https://github.com/republicroad/seal-editor/issues/5) [#4](https://github.com/republicroad/seal-editor/issues/4) [#2](https://github.com/republicroad/seal-editor/issues/2) [#6](https://github.com/republicroad/seal-editor/issues/6)
- **appshell:** crypto 待摘要内容切 TypedInput 万能值 + 仿真 toast i18n + Server run 事件桥 ([47e9c04](https://github.com/republicroad/seal-editor/commit/47e9c04477fd1f0b369b6815bc7949a02dc49ba7))
- **appshell:** 版本历史 unified patch 行级 diff（LCS 工具 + code-block 渲染）+ REPL 缺省 code-block 化 ([da33396](https://github.com/republicroad/seal-editor/commit/da33396240247ed1d35f12980c71c89efbccf8d9))
- **editor,appshell:** ADR-024 实施——函数参考面板宿主注入 + documentationUrl 构造链保全 ([7842616](https://github.com/republicroad/seal-editor/commit/7842616581215c65d70745bbec683189233cf26c))
- **kernel:** $ 诊断按表面分派（dt 单元波浪线）+ 引用源点击插入——轨道 A/B/C 落地 ([e783426](https://github.com/republicroad/seal-editor/commit/e78342614aa5136587e09c8f51333ca411570f09))
- **kernel:** $ 语义误用静态提示三件套——zen-reference §1.5 实测矩阵的编辑器面落地 ([130c9d1](https://github.com/republicroad/seal-editor/commit/130c9d1245b180d7c7183f8acef91cb75879b997))
- **kernel:** $ 误用诊断下沉 CM6 lint——从行下警告线到编辑时波浪线+快速修复 ([34dda6f](https://github.com/republicroad/seal-editor/commit/34dda6f73cf01286e58d3ff85f725a9b7e12f9b8))
- **kernel:** ADR-022 写路径切规范形收尾——standalone 表格面 {$call, kwargs} 化（arg_exprs 停写/规范形直读/prior 额外键保真）+ 漂移带 kwargsKeyCollision 歧义判定 + 验收 580 绿实施回执 ([3ae268f](https://github.com/republicroad/seal-editor/commit/3ae268f6ec0bc8d27a694e57f015d5a32bd4715c))
- **kernel:** dt 主表列级命中统计（D2）——fixturesRun 规则命中桥接进 dt 视图 ([e7008a6](https://github.com/republicroad/seal-editor/commit/e7008a6d978a0db6efe08b0565203f503619db19))
- **kernel:** dt 命中统计汇总条（D）+ 恒值比较哨兵（E） ([99bdff3](https://github.com/republicroad/seal-editor/commit/99bdff37799e7a56dd145c81fdb0ea38a6a254cc))
- **kernel:** i18n 覆盖第二期——规格面板/画布卡/散点 26 处接线 ([7c836ba](https://github.com/republicroad/seal-editor/commit/7c836bace64beb05a45f963e44e3d5cfa084a0a4))
- **kernel:** 实例依赖编辑入口 + 引用源面板 + 依赖声明漂移预检——ADR-015 增补编辑面收口 ([916193f](https://github.com/republicroad/seal-editor/commit/916193f6c8c8b615e5332fedf41188b2408a608c))
- **reui:** data-grid i18n 单 prop 全接线 + footer 组合能力示例——轨道 A 落地 ([49d307c](https://github.com/republicroad/seal-editor/commit/49d307c062360bc2d87069b25e522bfd64b32fea))
- **seal-editor+appshell:** PackAuthoring 活文档故事 + tester 组内仲裁语义（kind 收窄候选/tester 分流，OQ1 闭合）+ VersionLineDiff/runs code-block 故事 ([c26aa0c](https://github.com/republicroad/seal-editor/commit/c26aa0c142f515599d8d6f44007bb0fb2af573d5))
- **seal-editor+appshell:** reui 填缝——JSON 复制/骨架屏/toast 扩展 ([2a7a4ca](https://github.com/republicroad/seal-editor/commit/2a7a4ca781e4daeb9d1dd3f5ecd4b52469b8dd83))
- **seal-editor:** ⌘K 二期——宿主 extraCommands 注入 ([7d0efbc](https://github.com/republicroad/seal-editor/commit/7d0efbcf60cd6ea1b20a74aa28435df0df830628))
- **seal-editor:** ⌘K 全局调色板——节点添加/面板开合/节点跳转三组条目 ([00a46cd](https://github.com/republicroad/seal-editor/commit/00a46cdaab4c1f51d6adeed098d62a135341b187))
- **seal-editor:** ADR-017 [#1](https://github.com/republicroad/seal-editor/issues/1)-[#3](https://github.com/republicroad/seal-editor/issues/3) tester+rank 注册表——resolveCustomNode 六处消费点收敛 + renderTab 上下文增补 + definePack 糖（dg-infer 死路径修复） ([a48aac8](https://github.com/republicroad/seal-editor/commit/a48aac8c71c6328faf84806b899de27977e6b01c))
- **seal-editor:** cascader 移植——裁剪版 8 文件 + scroll-area/spinner 前置，懒 chunk 隔离 ([f2d9e81](https://github.com/republicroad/seal-editor/commit/f2d9e81822f1a0b08d55e8a28b86cce0a130b64d))
- **seal-editor:** dt 字段绑定浏览选择器——cascader 复用（零新增包体） ([8dfb2ed](https://github.com/republicroad/seal-editor/commit/8dfb2ed17561a805494ccbc1f5c20d51159f2ce6))
- **seal-editor:** dt 编辑形态升级——剪贴板启用/填充柄/格子 undo-redo/rejected 反馈 ([f4746fe](https://github.com/republicroad/seal-editor/commit/f4746fe0e55d36b1cf21ad05131b59bcf861bf6f))
- **seal-editor:** FieldPicker 层级化——cascader 树搜索弹层换装（插入语义不变） ([7a7ffe4](https://github.com/republicroad/seal-editor/commit/7a7ffe43ede57dac58b5da267ba25ca927af599d))
- **seal-editor:** reui code-block 裁剪移植 + run 历史详情 code-block 渲染（shiki 动态 chunk 隔离） ([f0df5a6](https://github.com/republicroad/seal-editor/commit/f0df5a6f8c4f2fecae65e470511d9534914cc5e2))
- **seal-editor:** Run 历史持久化——元数据环形常驻 + pin 载荷保留（混合方案） ([b2eb5b0](https://github.com/republicroad/seal-editor/commit/b2eb5b00a810c62ad5d6c8c860b47e430c37d918))
- **seal-editor:** timeline 原语移植 + 仿真 Run 历史时间线（可展开回看） ([02db945](https://github.com/republicroad/seal-editor/commit/02db9451006eed8d94fc06e67071f2856f0bf679))
- **seal-editor:** 治理谓词 allowedNamespaces——按 namespace/kind 过滤 customNodes ([31ca220](https://github.com/republicroad/seal-editor/commit/31ca220eb1ee9219d3520d6d5372b3d34dd401ff))
- **seal-editor:** 画布执行成功徽标 Motion Icon 接线 ([5fbaf98](https://github.com/republicroad/seal-editor/commit/5fbaf98b30dd93bd60ea76deff54b95012d2d660))
- **seal-editor:** 自定义函数编辑器深化——依赖调度可视化 + empty/alert 规范化 + TypedInput 公共导出 ([81939c3](https://github.com/republicroad/seal-editor/commit/81939c37fac9d7f0943f2f23d38526f2e9e89ca3))
- **seal-editor:** 面板 dock 上缘拖拽可视化 + 双击重置（可拖高度早已实装——缺的是可发现性） ([c444e99](https://github.com/republicroad/seal-editor/commit/c444e99d7fda66aa71b19c7184bfc71b07fc79a6))

# [1.35.1](https://github.com/republicroad/seal-editor/compare/@republicroad/seal-editor@1.35.0...@republicroad/seal-editor@1.35.1) (2026-10-24)

### Bug Fixes

- **seal-editor:** 1.35.0 发布产物漏层化修复——wrap 下沉为 vite closeBundle 插件（任一 build 路径含 prepublishOnly 裸构建均自动包裹；1.35.0 的 wrap 只链在 pnpm run build，prepublishOnly 重建出未层化 dist 上架）

# [1.35.0](https://github.com/republicroad/seal-editor/compare/@republicroad/seal-editor@1.34.0...@republicroad/seal-editor@1.35.0) (2026-10-24)

### Features

- **seal-editor:** 包 CSS 嵌入隔离（ADR-023 D1）——dist/style.css 构建后包进 @layer seal-editor（宿主 utilities 恒胜，嵌入安全成包默认性质；P1 :root 接管/P2 工具类反超治本）+ dark token 祖先形态宽容（data-mode 与 .seal-root 拆分兼容）
- **seal-editor:** LEGACY :root token 注入迁移告警（1.x 迁移窗口，2.0 退役——挂 .seal-root 后消失，ADR-023）

### Miscellaneous

- LEGACY 注入的宿主迁移指引随 CHANGELOG/ADR-023 发布

# [1.34.0](https://github.com/republicroad/seal-editor/compare/@republicroad/seal-editor@1.33.0...@republicroad/seal-editor@1.34.0) (2026-10-12)

### Features

- **seal-editor:** $ 语义误用静态提示三件套（zen-reference §1.5 实测矩阵编辑器面）——表达式行 $.<输入字段> 静默丢行提示（剥 $. 裸名建议）/ 行键与输入字段同名三义 hazard / 决策表全表达式单元 $. 导航提示条（field 列 unary $=列值不误报）
- **seal-editor:** TabExpression 补传映射后输入基面（inputField→get、loop→arrayItem），提示不依赖仿真

### Tests

- dollar 提示 demo story ×2（DollarHints / DollarNavNotice）+ zen-dollar-hints 单测 16 项（全量 599 绿）

# [1.33.0](https://github.com/republicroad/seal-editor/compare/@republicroad/seal-editor@1.32.0...@republicroad/seal-editor@1.33.0) (2026-10-08)

### Features

- **seal-editor:** reui code-block 裁剪移植（shiki 全动态 chunk）+ Run 历史详情 code-block 渲染（懒 chunk + 折叠/复制）
- **seal-editor:** ADR-017 插件体系编辑接管层——resolveCustomNode（tester+rank 组内仲裁）+ definePack 公共导出，六处消费点收敛，renderTab 增补 disabled/node 上下文

### Bug Fixes

- **seal-editor:** dg-infer 推理循环 return→continue——祖传空转修复（上游 jdm 同缺陷），自定义节点 inferTypes 首次真正生效
- **seal-editor:** graph defaultNodeTypes 惰性化——模块环入口序非确定性根修

# [1.32.0](https://github.com/republicroad/seal-editor/compare/@republicroad/seal-editor@1.31.0...@republicroad/seal-editor@1.32.0) (2026-10-08)

### Features

- **seal-editor:** ⌘K 二期——宿主 extraCommands 注入（graph-command-menu 合并宿主命令到条目头部；dg-store 增 extraCommands 状态）

# [1.31.0](https://github.com/republicroad/seal-editor/compare/@republicroad/seal-editor@1.30.0...@republicroad/seal-editor@1.31.0) (2026-10-07)

### Features

- **seal-editor:** 治理谓词 allowedNamespaces——按 namespace/kind 过滤 customNodes，三消费面自动继承（目录/⌘K 调色板/Components 面板）

# [1.30.0](https://github.com/republicroad/seal-editor/compare/@republicroad/seal-editor@1.29.0...@republicroad/seal-editor@1.30.0) (2026-10-07)

### Features

- **seal-editor:** ⌘K 全局调色板——节点添加/面板开合/节点跳转三组条目（Base UI Combobox 组合零新增包体；Ctrl/⌘+K 唤起，输入控件内让位）
- **seal-editor:** 面板 dock 上缘拖拽可视化（悬停主色条 + 85% 占比 + 双击重置）——拖拽能力此前已实装，本版补可发现性

# [1.29.0](https://github.com/republicroad/seal-editor/compare/@republicroad/seal-editor@1.28.0...@republicroad/seal-editor@1.29.0) (2026-10-07)

### Features

- **seal-editor:** Run 历史持久化——元数据环形常驻 + pin 载荷保留 + 未 pin 淘汰提示（GraphSimulator runsPersistenceKey 启用）
- **seal-editor:** dt 字段绑定浏览选择器已随 1.28.0，本版为持久化与水合扫尾（kernel 侧 store pin/水合动作）

# [1.28.0](https://github.com/republicroad/seal-editor/compare/@republicroad/seal-editor@1.27.0...@republicroad/seal-editor@1.28.0) (2026-10-07)

### Bug Fixes

- **seal-editor:** 表达式补全源惰性取用——UDF schema 晚注入不再被创建期快照挡住（回归测试两向钉住）

### Features

- **seal-editor:** 面板 dock 上缘拖拽可视化（悬停主色条 + row-resize 光标）+ maxHeight 85% 占比 + 双击重置
- **seal-editor:** dt 字段绑定浏览选择器——FieldEditPopover 内嵌 cascader（懒 chunk 复用零新增包体），variableTypeToPaths 字段源

# [1.27.0](https://github.com/republicroad/seal-editor/compare/@republicroad/seal-editor@1.26.0...@republicroad/seal-editor@1.27.0) (2026-10-07)

### Bug Fixes

- **seal-editor:** 表达式补全源惰性取用——UDF schema 晚注入（appshell useCustomNodes 异步）不再被创建期快照挡住，TypedInput 四处消费面补全恢复

### Features

- **seal-editor:** dt 字段绑定浏览选择器——FieldEditPopover 内嵌 cascader（懒 chunk 复用零新增包体），variableTypeToPaths 字段源（与 CM6 补全同源）

# [1.26.0](https://github.com/republicroad/seal-editor/compare/@republicroad/seal-editor@1.25.0...@republicroad/seal-editor@1.26.0) (2026-10-07)

### Features

- **seal-editor:** cascader 移植（裁剪版 8 文件 + scroll-area/spinner 前置，懒 chunk 77.5KB 隔离）+ FieldPicker 层级化——树搜索弹层换装，插入语义不变 ([f2d9e818](https://github.com/republicroad/seal-editor/commit/f2d9e818))
- **seal-editor:** timeline 原语移植 + 仿真 Run 历史时间线（Runs 段，点行展开该次输出回看，不重跑） ([bee3f87e](https://github.com/republicroad/seal-editor/commit/bee3f87e))
- **seal-editor:** dt 字段绑定浏览选择器——FieldEditPopover 内嵌 cascader（懒 chunk 复用零新增包体），variableTypeToPaths 字段源 ([8dfb2ed1](https://github.com/republicroad/seal-editor/commit/8dfb2ed1))

# [1.25.0](https://github.com/republicroad/seal-editor/compare/@republicroad/seal-editor@1.24.0...@republicroad/seal-editor@1.25.0) (2026-10-06)

### Features

- **seal-editor:** dt 编辑形态升级——剪贴板启用（commitCells 批量出口 + range 选区 + 列 cellEdit）、填充柄（cellFillHandle）、格子 undo/redo（rowId 寻址 + Ctrl+Z/Y + 工具栏按钮）、rejected 格反馈 ([f4746fe](https://github.com/republicroad/seal-editor/commit/f4746fe))
- **seal-editor:** 自定义函数编辑器深化——实例依赖调度可视化（层徽标 + 环警告带）、empty/alert 原语移植与空态/警告带规范化、TypedInput/TypedValue 公共导出 ([81939c3](https://github.com/republicroad/seal-editor/commit/81939c3))
- **seal-editor:** 画布执行成功徽标 Motion Icon 接线（check-circle 动效变体，与 error 徽标对称） ([5fbaf98](https://github.com/republicroad/seal-editor/commit/5fbaf98))

# [1.24.0](https://github.com/republicroad/seal-editor/compare/@republicroad/seal-editor@1.23.0...@republicroad/seal-editor@1.24.0) (2026-10-05)

### Bug Fixes

- **seal-editor:** jsdom Range.getClientRects polyfill——CM6 measureTextSize 崩溃修复 ([81064aa](https://github.com/republicroad/seal-editor/commit/81064aaf41d4f08422fefdd49ed1ee555638a4af))

### Features

- **seal-editor:** TypedInput 表达式模式 CM6 升级——maxRows 提升 + 布局适配 ([d5e9065](https://github.com/republicroad/seal-editor/commit/d5e906565d37adb14d5c1525aeaca27faeb96607))
- **seal-editor:** 画布节点执行结果徽标 + 删 Run Monitor——OQ7 编辑器可视化收口 ([f18b6b7](https://github.com/republicroad/seal-editor/commit/f18b6b7896416f227798f7dbff7ebbf0bb2cf34b))

# [1.23.0](https://github.com/republicroad/seal-editor/compare/@republicroad/seal-editor@1.22.0...@republicroad/seal-editor@1.23.0) (2026-10-04)

### Features

- **appshell:** 专用节点写路径规范形收编——四 tab 写器切具名 kwargs + 解析器双读（ADR-015/016 收尾） ([d608620](https://github.com/republicroad/seal-editor/commit/d608620d609dfa4909c44551cfd2520d53716058))
- **seal-editor:** TypedInput 表达式模式编辑器升级——Input → CodeMirror 6 紧凑实例 ([efdcc42](https://github.com/republicroad/seal-editor/commit/efdcc4226d5a3ca260953b506ee900cad2a45447))

# [1.22.0](https://github.com/republicroad/seal-editor/compare/@republicroad/seal-editor@1.21.0...@republicroad/seal-editor@1.22.0) (2026-10-04)

### Features

- **seal-editor:** $-路径形态实参检测与一键迁移——ADR-016 OQ7 随档动作② ([89efc54](https://github.com/republicroad/seal-editor/commit/89efc54c8d16a282bd815745ca65342ef789c612))

# [1.21.0](https://github.com/republicroad/seal-editor/compare/@republicroad/seal-editor@1.20.0...@republicroad/seal-editor@1.21.0) (2026-10-04)

### Bug Fixes

- **demo-server:** expandTypedValues 收窄——literal/reference 透传，仅拆 expression 信封 ([a44f260](https://github.com/republicroad/seal-editor/commit/a44f26046d2715d74ca3b1b148d07450794a6a52))
- **seal-editor:** typed-input 测试禁用 pointer-events 检查——CI 动画期 flake ([4176dd5](https://github.com/republicroad/seal-editor/commit/4176dd5232cf2b1658d5f5bb86283db084e7572f))

### Features

- **seal-editor:** TypedInput 二分呈现——引用折叠为表达式字段选择器 + $-作用域对齐 ([5d800c3](https://github.com/republicroad/seal-editor/commit/5d800c328cf55044dfab11482162363a11c90b86))
- **seal-editor:** 存储全量信封收紧——参数值三模式恒写信封（ADR-016 步骤 2） ([bc65bbe](https://github.com/republicroad/seal-editor/commit/bc65bbe402341e9f304562fb70bc369e16693a9a))

# [1.20.0](https://github.com/republicroad/seal-editor/compare/@republicroad/seal-editor@1.19.0...@republicroad/seal-editor@1.20.0) (2026-10-04)

### Bug Fixes

- **seal-editor:** renderTab 伸展包裹——节点页签与画布同一高度预算 ([23f15a3](https://github.com/republicroad/seal-editor/commit/23f15a3691371e3f6d5431fa4c08a5666f766e56))
- **seal-editor:** typed input 走查收口——信封存储协议 + 模式备忘/引用隐藏/fieldPaths 接线 ([15b24a2](https://github.com/republicroad/seal-editor/commit/15b24a27a32cddd9dff41d2715ff47d850ebde4e))
- **seal-editor:** 自定义函数编辑器深化批——右栏硬化/仿真内联/legacy 读转换/可见性语义 ([32ca85f](https://github.com/republicroad/seal-editor/commit/32ca85fefa1c7d35d53d27d6392d7276c8deb3bc))
- **seal-editor:** 面板抽屉三路关闭——内建头 X / Esc / 侧栏激活态强化 ([b1b9a05](https://github.com/republicroad/seal-editor/commit/b1b9a05a88cf592ca7fce984e3dde36ba457c0e2))

### Features

- **custom-node:** P2 InstanceEditor 主从编辑器——TypedInput 三模式 + 实例列表 + 键重复 + 漂移带 + 最小高度 ([ff1b286](https://github.com/republicroad/seal-editor/commit/ff1b286cdec1522c5600674dc58d9142f2dbe36e))
- **custom-node:** P2 主从编辑器接入——InstanceEditor 替换 CustomFunction + 兜底 tab 死代码清理 ([69597dd](https://github.com/republicroad/seal-editor/commit/69597ddc0770120fd9e26ec4e170994725cda7c7))
- **custom-node:** Windmill 双模式——表格 ↔ 代码切换 + 实例概览条 + i18n（ADR-015 增补 P2 完整落地） ([2971f28](https://github.com/republicroad/seal-editor/commit/2971f28bfbfc14c6978ff5451f953e6ed81656b4))
- **seal-editor:** TypedInput 二分呈现——引用折叠为表达式字段选择器 ([bdcd437](https://github.com/republicroad/seal-editor/commit/bdcd4373578cef57c6205346776e932ab97f5846))

# [1.19.0](https://github.com/republicroad/seal-editor/compare/@republicroad/seal-editor@1.18.0...@republicroad/seal-editor@1.19.0) (2026-10-02)

### Features

- **custom-node:** P1 多实例骨架 helpers——实例视图/排序/键重复/漂移汇总（ADR-015 增补 D 落地） ([e5aaf00](https://github.com/republicroad/seal-editor/commit/e5aaf0090e2d72e22ce3907141336ca175a7b08e))
- **custom-node:** typed input 万能值输入立项——设计规格 + 控件原语（缺口 D 立项） ([9e810f0](https://github.com/republicroad/seal-editor/commit/9e810f0fae9f5631b6724d02a7c85c8791c3421c))
- **custom-node:** 实例概览条——并行集合观 + 键重复 + 实例级漂移点标（ADR-015 增补 P1 UI 层） ([8153589](https://github.com/republicroad/seal-editor/commit/815358934c6a30e45e5b122add88d3e69504daa1))

# [1.18.0](https://github.com/republicroad/seal-editor/compare/@republicroad/seal-editor@1.17.0...@republicroad/seal-editor@1.18.0) (2026-10-02)

### Features

- **custom-node:** ADR-015 [#3](https://github.com/republicroad/seal-editor/issues/3)——写路径切规范形 {$call, kwargs} + expr_asts 停写 + 漂移带全量按名（zen-udf ^0.14.0） ([7fd7a83](https://github.com/republicroad/seal-editor/commit/7fd7a83ae16ac8b70696c1c218b89754e39504bc)), closes [#1](https://github.com/republicroad/seal-editor/issues/1)

# [1.17.0](https://github.com/republicroad/seal-editor/compare/@republicroad/seal-editor@1.16.0...@republicroad/seal-editor@1.17.0) (2026-10-02)

### Bug Fixes

- **storybook:** zen-engine 浏览器 stub（playground 同款）——kernel Storybook 打包 appshell stories 触发 napi 引擎链 ([d5f2a0b](https://github.com/republicroad/seal-editor/commit/d5f2a0b20089801490d4d4047da42406b5f7e32e))

### Features

- **custom-node:** 兜底 tab 参数漂移带——drift 模式第二次复用（input-node-ui-redesign 缺口 B） ([2d8ec32](https://github.com/republicroad/seal-editor/commit/2d8ec32260bc9c94335815f8aa833bd93a477386))
- **request-node:** 分屏联动编辑器——UI-2/UI-3 落地（input-node-ui-redesign 校准稿 UI-A/UI-B） ([2021153](https://github.com/republicroad/seal-editor/commit/2021153e4dd6f3bcbfe1250d82d46fea274c60d5))

# [1.16.0](https://github.com/republicroad/seal-editor/compare/@republicroad/seal-editor@1.15.0...@republicroad/seal-editor@1.16.0) (2026-10-01)

### Bug Fixes

- **request-node:** ajv 校验服务注册 ajv-formats——format 关键字缺失致整 schema 约束校验静默降级 ([d3b09fc](https://github.com/republicroad/seal-editor/commit/d3b09fc38fcd553fff781d4bc75e1f908e82d860))

### Features

- **request-node:** ADR-013 批次三 kernel——Run all + 结果矩阵 + 漂移事件流 ([cb668c2](https://github.com/republicroad/seal-editor/commit/cb668c21f1cb37ede3d936040ad190c819792a51)), closes [#6](https://github.com/republicroad/seal-editor/issues/6) [#8](https://github.com/republicroad/seal-editor/issues/8)
- **request-node:** ADR-013 批次二——ajv 懒加载约束校验 + 契约信封导入导出 + 用例列表软折叠 ([cf0771e](https://github.com/republicroad/seal-editor/commit/cf0771e612112d6056c8a4095fed34b8485a25e9)), closes [#5](https://github.com/republicroad/seal-editor/issues/5) [#7](https://github.com/republicroad/seal-editor/issues/7)
- **request-node:** InputContract 契约层——additive 双写存储 + schemaFingerprint + 漂移引擎（ADR-013 批次一 1/3） ([324668f](https://github.com/republicroad/seal-editor/commit/324668f88ca18f78c1e43060d6f82a89a371d9e3))
- **request-node:** 三视图与模拟器写路径统一切换契约层 + Examples 漂移徽标/迁移/确认（ADR-013 批次一 2/3） ([48c8aab](https://github.com/republicroad/seal-editor/commit/48c8aab58e7b03d48aa0184fa92b9a154fa9fcad))

# [1.15.0](https://github.com/republicroad/seal-editor/compare/@republicroad/seal-editor@1.14.0...@republicroad/seal-editor@1.15.0) (2026-10-01)

**Note:** Version bump only for package @republicroad/seal-editor

# [1.14.0](https://github.com/republicroad/seal-editor/compare/@republicroad/seal-editor@1.13.0...@republicroad/seal-editor@1.14.0) (2026-09-30)

**Note:** Version bump only for package @republicroad/seal-editor

# [1.13.0](https://github.com/republicroad/seal-editor/compare/@republicroad/seal-editor@1.12.0...@republicroad/seal-editor@1.13.0) (2026-09-30)

### Bug Fixes

- **graph:** simulator drawer positioning via inline style — re-resizable CSS was overriding the Tailwind absolute ([423fbea](https://github.com/republicroad/seal-editor/commit/423fbeae57be7cdfbdc7aff4decae4c5e4e9c96d))

# [1.12.0](https://github.com/republicroad/seal-editor/compare/@republicroad/seal-editor@1.11.0...@republicroad/seal-editor@1.12.0) (2026-09-30)

### Features

- **graph:** simulator panel becomes a floating bottom drawer — rises over the canvas ([51e76ab](https://github.com/republicroad/seal-editor/commit/51e76ab88e4389e51becfdfcf476aa2cd4d83f04))

# [1.11.0](https://github.com/republicroad/seal-editor/compare/@republicroad/seal-editor@1.10.0...@republicroad/seal-editor@1.11.0) (2026-09-29)

### Bug Fixes

- **kernel:** cell-selection apiRef as structural mutable ref — React 18 types make RefObject.current readonly ([c042b5d](https://github.com/republicroad/seal-editor/commit/c042b5d54962179111252a7cc5a283287056f87a))

### Features

- **kernel:** B1 row virtualization + B2 A' single-cell focus — ported from jdm 9eb5aa7e/2c48f461 ([e574f2d](https://github.com/republicroad/seal-editor/commit/e574f2da6d9d4b481b133dc134a5675ff77c62df))

# [1.10.0](https://github.com/republicroad/seal-editor/compare/@republicroad/seal-editor@1.9.0...@republicroad/seal-editor@1.10.0) (2026-09-29)

### Features

- **kernel,appshell:** ADR-009 [#2](https://github.com/republicroad/seal-editor/issues/2)/[#3](https://github.com/republicroad/seal-editor/issues/3) meta chain — spec.meta + panel origin badges (A1 remainder) ([27b7308](https://github.com/republicroad/seal-editor/commit/27b7308c68db170eac05d0f84dcecc62ddbe3bf5))

# [1.9.0](https://github.com/republicroad/seal-editor/compare/@republicroad/seal-editor@1.8.0...@republicroad/seal-editor@1.9.0) (2026-09-29)

### Features

- **kernel:** A2 — setUdfCompletions injected into the zen completion module ([6830ac1](https://github.com/republicroad/seal-editor/commit/6830ac17b228084648037df86aa2ead04f26d458))

# [1.8.0](https://github.com/republicroad/seal-editor/compare/@republicroad/seal-editor@1.7.0...@republicroad/seal-editor@1.8.0) (2026-09-29)

### Features

- **appshell,kernel:** ADR-008 L6 — panel search indexes container-internal tool names ([1f08b77](https://github.com/republicroad/seal-editor/commit/1f08b77f2ca309adee54ce73c277e1fb8e0e32a4))

# [1.7.0](https://github.com/republicroad/seal-editor/compare/@republicroad/seal-editor@1.6.0...@republicroad/seal-editor@1.7.0) (2026-09-29)

### Features

- **appshell,kernel:** ADR-008 L1+L3 — host header slots & simulation footer slot ([d159ae1](https://github.com/republicroad/seal-editor/commit/d159ae1fe55d57556862753b86e68fe68158d522))

# [1.6.0](https://github.com/republicroad/seal-editor/compare/@republicroad/seal-editor@1.5.0...@republicroad/seal-editor@1.6.0) (2026-09-28)

### Bug Fixes

- **dt:** cast DataGrid table prop (W1-C follow-up) ([761455b](https://github.com/republicroad/seal-editor/commit/761455b3900269142a67d015d467c3ba0242f209))

### Features

- **dt:** column visibility menu on the grid-rendered decision table ([0d5f2b0](https://github.com/republicroad/seal-editor/commit/0d5f2b0596934a234839595335b3cc7f75e00f06))

# [1.5.0](https://github.com/republicroad/seal-editor/compare/@republicroad/seal-editor@1.4.0...@republicroad/seal-editor@1.5.0) (2026-09-27)

### Bug Fixes

- **graph:** render branch label chip inside EdgeLabelRenderer (59227fd) ([b749c95](https://github.com/republicroad/seal-editor/commit/b749c9592056a40bcc7afa9b02d17f483766e6ef))
- **lint:** opaque module boundary for body drag-style writes (react-compiler gate) ([a07b95d](https://github.com/republicroad/seal-editor/commit/a07b95d00d8e2d399f2d05fd471752881f648c09))
- **schema:** declare edge name + parse-fidelity round-trip test ([7cb6dc0](https://github.com/republicroad/seal-editor/commit/7cb6dc0f1490e130bf77ea384c6e459681189967))
- **schema:** declare switch statements[].name — zod was silently dropping case names ([0432676](https://github.com/republicroad/seal-editor/commit/0432676d7774e8b784efc00bf5b73c30cc77eedd))
- **theme:** decision-node --grl-color-* residue -> --seal-color-* (33d04be) ([2400106](https://github.com/republicroad/seal-editor/commit/240010691536e772dc7cdafdf82faa2135c86256))

### Features

- **dt:** decision-table core editor rendered through the ReUI data-grid (Phase 0+1 port) ([ed09b34](https://github.com/republicroad/seal-editor/commit/ed09b343e44d3fe2a4a6e8119598b2fd893f40d4))
- **dt:** removal semantics unify on removeRowWithUndo + simulator panel polish ([de81c1c](https://github.com/republicroad/seal-editor/commit/de81c1ce96bf3213e6d0a2d6614bc7057cb019b1))
- **function:** IoInspector — collapsible Input/Output panel in the debugger ([4d651f7](https://github.com/republicroad/seal-editor/commit/4d651f7e3dc0db1a34497ac55b7a08d920688462))
- **graph:** switch condition rows — hover-revealed delete (WS2 batch B) ([464ad8b](https://github.com/republicroad/seal-editor/commit/464ad8b10e341feae18e48e4dcb0591bb4e298f9))
- **seal-demo:** npm-consumption validation app (S1-S3) ([de28219](https://github.com/republicroad/seal-editor/commit/de2821944efb532cc8dc2660e507f6541146c0cd))
- **table:** WS2-B1 port — ReUI data-grid foundation + TanStack v9 unification ([30f11b7](https://github.com/republicroad/seal-editor/commit/30f11b750afaed7b8917daa0d6477eb4cc716fc2))
- **table:** WS2-B2/B3 port — Excel dialogs on the ReUI data-grid + read-only preview ([ae6d5ed](https://github.com/republicroad/seal-editor/commit/ae6d5ed27daafd5422e0c014f88960348dfc53a7))
- **ui:** primitives Steps internals swapped to the vendored ReUI stepper (WS2-B2a port) ([e3bb2c2](https://github.com/republicroad/seal-editor/commit/e3bb2c2c5aa412c1338d60b28e33784ff72eea70))
- **ui:** specification settings panels — ReUI frame as the shared shell ([dcbd68b](https://github.com/republicroad/seal-editor/commit/dcbd68ba3c86924289072449282b7200ed9aabfb)), closes [#4](https://github.com/republicroad/seal-editor/issues/4)

## [1.4.2](https://github.com/republicroad/seal-editor/compare/@republicroad/seal-editor@1.4.1...@republicroad/seal-editor@1.4.2) (2026-09-26)

### Bug Fixes

- **schema:** declare edge name + parse-fidelity round-trip test ([290183a](https://github.com/republicroad/seal-editor/commit/290183a6ba14389966493667dc4df64554b61f35))

## [1.4.1](https://github.com/republicroad/seal-editor/compare/@republicroad/seal-editor@1.4.0...@republicroad/seal-editor@1.4.1) (2026-09-26)

### Bug Fixes

- **graph:** render branch label chip inside EdgeLabelRenderer (59227fd) ([eceaa56](https://github.com/republicroad/seal-editor/commit/eceaa56c0d438710af451c3c94bbc9823c92b817))
- **schema:** declare switch statements[].name — zod was silently dropping case names ([72c83e7](https://github.com/republicroad/seal-editor/commit/72c83e73352dd508b68cec34c7116c5cc9e062da))
- **theme:** decision-node --grl-color-* residue -> --seal-color-* (33d04be) ([7376cac](https://github.com/republicroad/seal-editor/commit/7376caccca5857aa7e22c2e41e4ad87c9685fe6c))

### Features

- **seal-demo:** npm-consumption validation app (S1-S3) ([de28219](https://github.com/republicroad/seal-editor/commit/de2821944efb532cc8dc2660e507f6541146c0cd))

# [1.4.0](https://github.com/republicroad/seal-editor/compare/@republicroad/seal-editor@1.3.0...@republicroad/seal-editor@1.4.0) (2026-09-25)

### Features

- **graph:** switch case-name field mirrors onto branch edge label (WS1-R4) ([fb7b930](https://github.com/republicroad/seal-editor/commit/fb7b9308740b413569e0ae3de1121222d6e99d3b))

# [1.3.0](https://github.com/republicroad/seal-editor/compare/@republicroad/seal-editor@1.2.0...@republicroad/seal-editor@1.3.0) (2026-09-25)

### Features

- **graph:** dagre auto-layout via side-toolbar button (WS1-R6) ([d50d354](https://github.com/republicroad/seal-editor/commit/d50d35471c10f97bd5082f631297e634e90516ba))

# 1.2.0 (2026-09-25)

### Bug Fixes

- finish jdm-editor -> seal-editor rename across docs, CI, scripts and lockfile ([436d5ce](https://github.com/republicroad/seal-editor/commit/436d5ce06f617ec699b4c7a62286a7abb0762e60))
- **i18n:** add missing zh-CN common.clear and a real key-parity test ([4b57102](https://github.com/republicroad/seal-editor/commit/4b571029b6237c935820ce2ee0bbb177bc9beee1))
- **kernel:** guard-style randomUUID polyfill for non-secure contexts (ADR-007) ([655f0bc](https://github.com/republicroad/seal-editor/commit/655f0bcea35b1bc6aba97139328ea831c1eddf09))
- **kernel:** type the randomUUID polyfill against the DOM template-literal return ([f91ceac](https://github.com/republicroad/seal-editor/commit/f91ceac717d909d432face7299fb6e89335151af))

### Features

- **simulator:** run-strip error-code badge for failed nodes (WS1-R7) ([a75927d](https://github.com/republicroad/seal-editor/commit/a75927d3aecde4f0b1aee2a81f89e883404f9e38))
- **site:** landing page for the Pages root — hub for docs and storybook ([5b19bc1](https://github.com/republicroad/seal-editor/commit/5b19bc1f80586b0713b99cef9e31e64d5492cc79))

# 1.1.0 (2026-09-24)

### Features

- **kernel:** WS1-R4 — branch path label chips on edges ([59227fd](https://github.com/republicroad/seal-editor/commit/59227fd4f026ccf1f06b39cff9bf412b4cfab888))

# [1.52.0](https://github.com/gorules/jdm-editor/compare/@gorules/jdm-editor@1.51.5...@gorules/jdm-editor@1.52.0) (2026-05-13)

### Features

- graph view serialization ([#239](https://github.com/gorules/jdm-editor/issues/239)) ([4d35998](https://github.com/gorules/jdm-editor/commit/4d3599823186d43a8dda7d5cd3bc61faa4100d9b))

## [1.51.5](https://github.com/gorules/jdm-editor/compare/@gorules/jdm-editor@1.51.4...@gorules/jdm-editor@1.51.5) (2026-03-17)

**Note:** Version bump only for package @gorules/jdm-editor

## [1.51.4](https://github.com/gorules/jdm-editor/compare/@gorules/jdm-editor@1.51.3...@gorules/jdm-editor@1.51.4) (2026-03-11)

### Bug Fixes

- modal not showing on delete issue ([#226](https://github.com/gorules/jdm-editor/issues/226)) ([9a0982e](https://github.com/gorules/jdm-editor/commit/9a0982ed14a62591b695d9bf0ce052b2d039d866))

## [1.51.3](https://github.com/gorules/jdm-editor/compare/@gorules/jdm-editor@1.51.2...@gorules/jdm-editor@1.51.3) (2026-03-04)

### Bug Fixes

- expression builder ([#234](https://github.com/gorules/jdm-editor/issues/234)) ([4994e87](https://github.com/gorules/jdm-editor/commit/4994e87bee4a135ff4b8852fa470851aff406619))

## [1.51.2](https://github.com/gorules/jdm-editor/compare/@gorules/jdm-editor@1.51.1...@gorules/jdm-editor@1.51.2) (2026-02-13)

### Bug Fixes

- add expression builder defaults ([#233](https://github.com/gorules/jdm-editor/issues/233)) ([46dda06](https://github.com/gorules/jdm-editor/commit/46dda06568554b13adfc245d67189480df14e01d))

## [1.51.1](https://github.com/gorules/jdm-editor/compare/@gorules/jdm-editor@1.51.0...@gorules/jdm-editor@1.51.1) (2026-02-13)

### Bug Fixes

- minor expression builder fixes ([#232](https://github.com/gorules/jdm-editor/issues/232)) ([20f9e27](https://github.com/gorules/jdm-editor/commit/20f9e275943ddc22cb5c782fbb65dea248491773))

# [1.51.0](https://github.com/gorules/jdm-editor/compare/@gorules/jdm-editor@1.50.6...@gorules/jdm-editor@1.51.0) (2026-02-12)

### Features

- ui expression builder ([#231](https://github.com/gorules/jdm-editor/issues/231)) ([8fd7621](https://github.com/gorules/jdm-editor/commit/8fd76212ed5218e3267d0ea6bbc8a70ad443cd3d))

## [1.50.6](https://github.com/gorules/jdm-editor/compare/@gorules/jdm-editor@1.50.5...@gorules/jdm-editor@1.50.6) (2026-01-19)

**Note:** Version bump only for package @gorules/jdm-editor

## [1.50.5](https://github.com/gorules/jdm-editor/compare/@gorules/jdm-editor@1.50.4...@gorules/jdm-editor@1.50.5) (2026-01-14)

### Bug Fixes

- allow external control of variable type for tables and expressions ([#220](https://github.com/gorules/jdm-editor/issues/220)) ([e86f199](https://github.com/gorules/jdm-editor/commit/e86f19923203a5e24ddd5d61405f5baa5481f74f))

## [1.50.4](https://github.com/gorules/jdm-editor/compare/@gorules/jdm-editor@1.50.3...@gorules/jdm-editor@1.50.4) (2025-11-26)

### Bug Fixes

- code highlighter line breaks ([#218](https://github.com/gorules/jdm-editor/issues/218)) ([ff1b613](https://github.com/gorules/jdm-editor/commit/ff1b6136a2c66b31ed1199be2442ad590408f087))

## [1.50.3](https://github.com/gorules/jdm-editor/compare/@gorules/jdm-editor@1.50.2...@gorules/jdm-editor@1.50.3) (2025-11-25)

### Bug Fixes

- table cell style ([#217](https://github.com/gorules/jdm-editor/issues/217)) ([7fff728](https://github.com/gorules/jdm-editor/commit/7fff7281eb955f8fdcee145a4b45ea19da7f5527))

## [1.50.2](https://github.com/gorules/jdm-editor/compare/@gorules/jdm-editor@1.50.1...@gorules/jdm-editor@1.50.2) (2025-11-25)

### Bug Fixes

- safe assign diff ([#216](https://github.com/gorules/jdm-editor/issues/216)) ([56f5ef7](https://github.com/gorules/jdm-editor/commit/56f5ef71debf2b4b1c8b0a2f76fb7a43c1519a20))

## [1.50.1](https://github.com/gorules/jdm-editor/compare/@gorules/jdm-editor@1.50.0...@gorules/jdm-editor@1.50.1) (2025-11-25)

### Bug Fixes

- improve decision table performance ([#215](https://github.com/gorules/jdm-editor/issues/215)) ([cb35cca](https://github.com/gorules/jdm-editor/commit/cb35ccaa3e478e3a7b38c9cce6c40abcf982d4fd))

# [1.50.0](https://github.com/gorules/jdm-editor/compare/@gorules/jdm-editor@1.49.2...@gorules/jdm-editor@1.50.0) (2025-11-24)

### Bug Fixes

- **GRL-300:** incorrect simulation trace type ([#210](https://github.com/gorules/jdm-editor/issues/210)) ([a51447d](https://github.com/gorules/jdm-editor/commit/a51447d5ec8b1ab21ab224a53f717559a6f62671))
- **GRL-301:** use for-const-of for generator iteration ([#211](https://github.com/gorules/jdm-editor/issues/211)) ([88ea3ac](https://github.com/gorules/jdm-editor/commit/88ea3ac62ce558433cf3a35ffd98d3ed33c50ecd))
- **GRL-302:** prevent mutation of frozen object ([#212](https://github.com/gorules/jdm-editor/issues/212)) ([3f44439](https://github.com/gorules/jdm-editor/commit/3f44439cdb34ca9e4f317e0ddf0570c5cd90b2f1))
- **GRL-303:** codemirror cursor out of bounds ([#213](https://github.com/gorules/jdm-editor/issues/213)) ([675e123](https://github.com/gorules/jdm-editor/commit/675e123751293cebbda825a94dfc383eb5507782))
- remove omitNodes fn options ([#214](https://github.com/gorules/jdm-editor/issues/214)) ([9df3374](https://github.com/gorules/jdm-editor/commit/9df3374acf3d75e9b2aebf603a5c0a61146f02e8))

## [1.49.2](https://github.com/gorules/jdm-editor/compare/@gorules/jdm-editor@1.49.1...@gorules/jdm-editor@1.49.2) (2025-11-17)

### Bug Fixes

- trace not showing for falsy values ([#208](https://github.com/gorules/jdm-editor/issues/208)) ([98660af](https://github.com/gorules/jdm-editor/commit/98660af3dbfb491ce5ce04516aa4f6ecd229e0aa))

## [1.49.1](https://github.com/gorules/jdm-editor/compare/@gorules/jdm-editor@1.49.0...@gorules/jdm-editor@1.49.1) (2025-11-17)

### Bug Fixes

- incorrect expression trace ([#207](https://github.com/gorules/jdm-editor/issues/207)) ([0bdc7ab](https://github.com/gorules/jdm-editor/commit/0bdc7abcb722e61a15b94ee05641c4c089bb2942))

# [1.49.0](https://github.com/gorules/jdm-editor/compare/@gorules/jdm-editor@1.48.1...@gorules/jdm-editor@1.49.0) (2025-11-13)

### Features

- branches ([#205](https://github.com/gorules/jdm-editor/issues/205)) ([6acca06](https://github.com/gorules/jdm-editor/commit/6acca063de3dc7fe92d98aa1866a2f3b50f0b7c1))

## [1.48.1](https://github.com/gorules/jdm-editor/compare/@gorules/jdm-editor@1.48.0...@gorules/jdm-editor@1.48.1) (2025-11-08)

### Bug Fixes

- **excel-import:** excel data mapping improvements ([#206](https://github.com/gorules/jdm-editor/issues/206)) ([286c717](https://github.com/gorules/jdm-editor/commit/286c717467aefe6caaf47c748a836abecd0180dc))

# [1.48.0](https://github.com/gorules/jdm-editor/compare/@gorules/jdm-editor@1.47.0...@gorules/jdm-editor@1.48.0) (2025-11-07)

### Features

- **jdm-editor:** excel data mapping ([#200](https://github.com/gorules/jdm-editor/issues/200)) ([912c16e](https://github.com/gorules/jdm-editor/commit/912c16e5be2bbc5dc435398c700aea4e974acbc5))

# [1.47.0](https://github.com/gorules/jdm-editor/compare/@gorules/jdm-editor@1.46.0...@gorules/jdm-editor@1.47.0) (2025-09-11)

### Features

- add http auth types ([#198](https://github.com/gorules/jdm-editor/issues/198)) ([dde7887](https://github.com/gorules/jdm-editor/commit/dde7887786aaf00f741aa9b1c76bab214efb2988))

# [1.46.0](https://github.com/gorules/jdm-editor/compare/@gorules/jdm-editor@1.45.0...@gorules/jdm-editor@1.46.0) (2025-08-25)

### Features

- add variable deserializer ([#195](https://github.com/gorules/jdm-editor/issues/195)) ([c249772](https://github.com/gorules/jdm-editor/commit/c249772ec1c53073824506e11b877b6c805ae5c7))

# [1.45.0](https://github.com/gorules/jdm-editor/compare/@gorules/jdm-editor@1.44.1...@gorules/jdm-editor@1.45.0) (2025-07-03)

### Features

- function settings ([#191](https://github.com/gorules/jdm-editor/issues/191)) ([67a7b63](https://github.com/gorules/jdm-editor/commit/67a7b63090afd26f55a01f9ab7482e1f9a86251f))

## [1.44.1](https://github.com/gorules/jdm-editor/compare/@gorules/jdm-editor@1.44.0...@gorules/jdm-editor@1.44.1) (2025-06-25)

**Note:** Version bump only for package @gorules/jdm-editor

# [1.44.0](https://github.com/gorules/jdm-editor/compare/@gorules/jdm-editor@1.43.0...@gorules/jdm-editor@1.44.0) (2025-06-25)

### Features

- views ([#187](https://github.com/gorules/jdm-editor/issues/187)) ([68ac0e6](https://github.com/gorules/jdm-editor/commit/68ac0e6d9649b4551f4af16a852745db27651e17))

# [1.43.0](https://github.com/gorules/jdm-editor/compare/@gorules/jdm-editor@1.42.1...@gorules/jdm-editor@1.43.0) (2025-06-18)

### Features

- assignment ([#185](https://github.com/gorules/jdm-editor/issues/185)) ([af871f7](https://github.com/gorules/jdm-editor/commit/af871f7b048c65b54af4eea664090566b1827ee2))

## [1.42.1](https://github.com/gorules/jdm-editor/compare/@gorules/jdm-editor@1.42.0...@gorules/jdm-editor@1.42.1) (2025-06-09)

### Bug Fixes

- isLoop check ([#184](https://github.com/gorules/jdm-editor/issues/184)) ([6a241b4](https://github.com/gorules/jdm-editor/commit/6a241b437974787e76476b74030d96f9898dd053))

# [1.42.0](https://github.com/gorules/jdm-editor/compare/@gorules/jdm-editor@1.41.2...@gorules/jdm-editor@1.42.0) (2025-06-04)

### Features

- loop debug ([#181](https://github.com/gorules/jdm-editor/issues/181)) ([5628be8](https://github.com/gorules/jdm-editor/commit/5628be82de8d511cb857bbc9df6fea14f9d15478))

## [1.41.2](https://github.com/gorules/jdm-editor/compare/@gorules/jdm-editor@1.41.1...@gorules/jdm-editor@1.41.2) (2025-05-23)

### Bug Fixes

- code editor strict mode ([#179](https://github.com/gorules/jdm-editor/issues/179)) ([fc6f7fe](https://github.com/gorules/jdm-editor/commit/fc6f7fe8140f65b0c0d293aedf664de5463b4d65))

## [1.41.1](https://github.com/gorules/jdm-editor/compare/@gorules/jdm-editor@1.41.0...@gorules/jdm-editor@1.41.1) (2025-05-23)

**Note:** Version bump only for package @gorules/jdm-editor

# [1.41.0](https://github.com/gorules/jdm-editor/compare/@gorules/jdm-editor@1.40.4...@gorules/jdm-editor@1.41.0) (2025-05-23)

**Note:** Version bump only for package @gorules/jdm-editor

## [1.40.4](https://github.com/gorules/jdm-editor/compare/@gorules/jdm-editor@1.40.3...@gorules/jdm-editor@1.40.4) (2025-05-22)

### Bug Fixes

- incorrect vt types ([#176](https://github.com/gorules/jdm-editor/issues/176)) ([cb83a7c](https://github.com/gorules/jdm-editor/commit/cb83a7c127e2a84bb6443770a045ad0b1db9e85e))

## [1.40.3](https://github.com/gorules/jdm-editor/compare/@gorules/jdm-editor@1.40.2...@gorules/jdm-editor@1.40.3) (2025-05-21)

**Note:** Version bump only for package @gorules/jdm-editor

## [1.40.2](https://github.com/gorules/jdm-editor/compare/@gorules/jdm-editor@1.40.1...@gorules/jdm-editor@1.40.2) (2025-05-20)

**Note:** Version bump only for package @gorules/jdm-editor

## [1.40.1](https://github.com/gorules/jdm-editor/compare/@gorules/jdm-editor@1.40.0...@gorules/jdm-editor@1.40.1) (2025-05-20)

### Bug Fixes

- expression key autosize ([#173](https://github.com/gorules/jdm-editor/issues/173)) ([f24a1f8](https://github.com/gorules/jdm-editor/commit/f24a1f86a3ed5291d32669b4825310725a0222a4))

# [1.40.0](https://github.com/gorules/jdm-editor/compare/@gorules/jdm-editor@1.39.0...@gorules/jdm-editor@1.40.0) (2025-05-14)

**Note:** Version bump only for package @gorules/jdm-editor

# [1.39.0](https://github.com/gorules/jdm-editor/compare/@gorules/jdm-editor@1.38.2...@gorules/jdm-editor@1.39.0) (2025-05-12)

### Features

- date v2 ([#168](https://github.com/gorules/jdm-editor/issues/168)) ([8c0d3a6](https://github.com/gorules/jdm-editor/commit/8c0d3a6f9b4fe7f55ddd17096d5d32843d6fe9e4))

## [1.38.2](https://github.com/gorules/jdm-editor/compare/@gorules/jdm-editor@1.38.1...@gorules/jdm-editor@1.38.2) (2025-05-05)

### Bug Fixes

- expression selection ([#169](https://github.com/gorules/jdm-editor/issues/169)) ([15956ff](https://github.com/gorules/jdm-editor/commit/15956ffa9739e015b6821827edaba61108c799c8))

## [1.38.1](https://github.com/gorules/jdm-editor/compare/@gorules/jdm-editor@1.38.0...@gorules/jdm-editor@1.38.1) (2025-04-28)

### Bug Fixes

- expression live preview ([#164](https://github.com/gorules/jdm-editor/issues/164)) ([ff98c8a](https://github.com/gorules/jdm-editor/commit/ff98c8a3f85f24b36697ed8d3f32f074b299f721))

# [1.38.0](https://github.com/gorules/jdm-editor/compare/@gorules/jdm-editor@1.37.1...@gorules/jdm-editor@1.38.0) (2025-04-28)

### Features

- expression function system ([#163](https://github.com/gorules/jdm-editor/issues/163)) ([8b069aa](https://github.com/gorules/jdm-editor/commit/8b069aa114b95517b927769d1d6bb217ff4c9ca7))

## [1.37.1](https://github.com/gorules/jdm-editor/compare/@gorules/jdm-editor@1.37.0...@gorules/jdm-editor@1.37.1) (2025-04-15)

### Bug Fixes

- incorrect style filename ([#161](https://github.com/gorules/jdm-editor/issues/161)) ([22eca31](https://github.com/gorules/jdm-editor/commit/22eca3189bbb79d42ef898af22c5f6f89cd2fb23))

# [1.37.0](https://github.com/gorules/jdm-editor/compare/@gorules/jdm-editor@1.36.0...@gorules/jdm-editor@1.37.0) (2025-04-15)

**Note:** Version bump only for package @gorules/jdm-editor

# [1.36.0](https://github.com/gorules/jdm-editor/compare/@gorules/jdm-editor@1.35.1...@gorules/jdm-editor@1.36.0) (2025-04-15)

### Bug Fixes

- circular imports ([#159](https://github.com/gorules/jdm-editor/issues/159)) ([e7bf22a](https://github.com/gorules/jdm-editor/commit/e7bf22a3f375a0104c2d99177be41074ded5893e))

## [1.35.1](https://github.com/gorules/jdm-editor/compare/@gorules/jdm-editor@1.35.0...@gorules/jdm-editor@1.35.1) (2025-04-14)

### Bug Fixes

- active rules without wasm ([#158](https://github.com/gorules/jdm-editor/issues/158)) ([13475e6](https://github.com/gorules/jdm-editor/commit/13475e630c159b0e59fef879d02b74b3827b8c7a))

# [1.35.0](https://github.com/gorules/jdm-editor/compare/@gorules/jdm-editor@1.34.2...@gorules/jdm-editor@1.35.0) (2025-04-14)

### Features

- decision table design ([#157](https://github.com/gorules/jdm-editor/issues/157)) ([aa363cc](https://github.com/gorules/jdm-editor/commit/aa363cc2987b745c360a9c6fd4603a6f2b9d7a4d))

## [1.34.2](https://github.com/gorules/jdm-editor/compare/@gorules/jdm-editor@1.34.1...@gorules/jdm-editor@1.34.2) (2025-03-27)

### Bug Fixes

- console log parsing ([#156](https://github.com/gorules/jdm-editor/issues/156)) ([ddb0749](https://github.com/gorules/jdm-editor/commit/ddb0749a6a496e48dd25cd78b807f118373da4ab))

## [1.34.1](https://github.com/gorules/jdm-editor/compare/@gorules/jdm-editor@1.34.0...@gorules/jdm-editor@1.34.1) (2025-03-27)

### Bug Fixes

- **jdm-editor:** excel header cell note ([#155](https://github.com/gorules/jdm-editor/issues/155)) ([91b6be5](https://github.com/gorules/jdm-editor/commit/91b6be5fcf1cb0281c896b85223af4bcf4ea90a9))
- update immer import ([#145](https://github.com/gorules/jdm-editor/issues/145)) ([762886d](https://github.com/gorules/jdm-editor/commit/762886da59140f452c9514ba9a2903578a4b04c4))

# [1.34.0](https://github.com/gorules/jdm-editor/compare/@gorules/jdm-editor@1.33.1...@gorules/jdm-editor@1.34.0) (2025-03-24)

### Features

- better dnd handling ([#152](https://github.com/gorules/jdm-editor/issues/152)) ([7ce9a73](https://github.com/gorules/jdm-editor/commit/7ce9a73b0e09909d9a8c66d802869d55b26a3f2f))

## [1.33.1](https://github.com/gorules/jdm-editor/compare/@gorules/jdm-editor@1.33.0...@gorules/jdm-editor@1.33.1) (2025-03-20)

### Bug Fixes

- add safety for type inference ([#153](https://github.com/gorules/jdm-editor/issues/153)) ([65b811c](https://github.com/gorules/jdm-editor/commit/65b811cc450e86bce61d90fabc39d542324b1767))

# [1.33.0](https://github.com/gorules/jdm-editor/compare/@gorules/jdm-editor@1.32.3...@gorules/jdm-editor@1.33.0) (2025-03-04)

### Bug Fixes

- dt full width and excel fix ([#150](https://github.com/gorules/jdm-editor/issues/150)) ([e310f3f](https://github.com/gorules/jdm-editor/commit/e310f3f0d63a0d90a65de592cf3942dd03de2d99))

## [1.32.3](https://github.com/gorules/jdm-editor/compare/@gorules/jdm-editor@1.32.2...@gorules/jdm-editor@1.32.3) (2025-01-10)

### Bug Fixes

- input output schema diff logic ([#140](https://github.com/gorules/jdm-editor/issues/140)) ([605c610](https://github.com/gorules/jdm-editor/commit/605c610bbb4360e1856174d674c9a1dde3b9f760))

## [1.32.2](https://github.com/gorules/jdm-editor/compare/@gorules/jdm-editor@1.32.1...@gorules/jdm-editor@1.32.2) (2025-01-08)

### Bug Fixes

- request and response diff ([#139](https://github.com/gorules/jdm-editor/issues/139)) ([83d6067](https://github.com/gorules/jdm-editor/commit/83d606700631e156ccf1c4ae5d4b6c32650c1967))

## [1.32.1](https://github.com/gorules/jdm-editor/compare/@gorules/jdm-editor@1.32.0...@gorules/jdm-editor@1.32.1) (2024-12-26)

### Bug Fixes

- remove stoplight ([#137](https://github.com/gorules/jdm-editor/issues/137)) ([a5ece23](https://github.com/gorules/jdm-editor/commit/a5ece238abea5ac7425560780c83592402b01103))

# [1.32.0](https://github.com/gorules/jdm-editor/compare/@gorules/jdm-editor@1.31.1...@gorules/jdm-editor@1.32.0) (2024-12-25)

### Features

- json schema validation ([#136](https://github.com/gorules/jdm-editor/issues/136)) ([4419202](https://github.com/gorules/jdm-editor/commit/4419202b173065934ba221bc15e7d7a5047b2e79))

## [1.31.1](https://github.com/gorules/jdm-editor/compare/@gorules/jdm-editor@1.31.0...@gorules/jdm-editor@1.31.1) (2024-12-20)

### Bug Fixes

- remove function additional modules ([#135](https://github.com/gorules/jdm-editor/issues/135)) ([1c4adc8](https://github.com/gorules/jdm-editor/commit/1c4adc89289ac1aeb7fcb1cad3f6446cccef5f9d))

# [1.31.0](https://github.com/gorules/jdm-editor/compare/@gorules/jdm-editor@1.30.0...@gorules/jdm-editor@1.31.0) (2024-12-19)

### Features

- customizable left panel ([#132](https://github.com/gorules/jdm-editor/issues/132)) ([3cf3a3b](https://github.com/gorules/jdm-editor/commit/3cf3a3b1ec8441cd945b27bfc963d5d550bdd617))

# [1.30.0](https://github.com/gorules/jdm-editor/compare/@gorules/jdm-editor@1.29.0...@gorules/jdm-editor@1.30.0) (2024-12-13)

### Features

- store decision table size ([#130](https://github.com/gorules/jdm-editor/issues/130)) ([7ffa470](https://github.com/gorules/jdm-editor/commit/7ffa4702c195e3c0c63471759be7bc5e77ac3104))

# [1.29.0](https://github.com/gorules/jdm-editor/compare/@gorules/jdm-editor@1.28.1...@gorules/jdm-editor@1.29.0) (2024-12-09)

### Features

- add libraries tab to functions ([#129](https://github.com/gorules/jdm-editor/issues/129)) ([5339014](https://github.com/gorules/jdm-editor/commit/5339014784670d8bbcdf3bb417d5079c017fd625))

## [1.28.1](https://github.com/gorules/jdm-editor/compare/@gorules/jdm-editor@1.28.0...@gorules/jdm-editor@1.28.1) (2024-12-08)

### Bug Fixes

- incorrect rollup externals ([#128](https://github.com/gorules/jdm-editor/issues/128)) ([e5f8b19](https://github.com/gorules/jdm-editor/commit/e5f8b19854305d93b0ac8e45603accff23aff612))

# [1.28.0](https://github.com/gorules/jdm-editor/compare/@gorules/jdm-editor@1.27.1...@gorules/jdm-editor@1.28.0) (2024-12-08)

### Features

- ui/ux improvements ([#127](https://github.com/gorules/jdm-editor/issues/127)) ([d5ad95d](https://github.com/gorules/jdm-editor/commit/d5ad95deec6beaf4bfb3cab753d3af142110f60a))

## [1.27.1](https://github.com/gorules/jdm-editor/compare/@gorules/jdm-editor@1.27.0...@gorules/jdm-editor@1.27.1) (2024-12-07)

### Bug Fixes

- add union for error and result, allowing both to be displayed ([#126](https://github.com/gorules/jdm-editor/issues/126)) ([56bc11c](https://github.com/gorules/jdm-editor/commit/56bc11c2688e7e4edebd797a095e559a1e707ed1))

# [1.27.0](https://github.com/gorules/jdm-editor/compare/@gorules/jdm-editor@1.26.0...@gorules/jdm-editor@1.27.0) (2024-12-06)

### Features

- improve simulator ([#125](https://github.com/gorules/jdm-editor/issues/125)) ([6701b0e](https://github.com/gorules/jdm-editor/commit/6701b0ee4fda2cdd614cbdf33562a2b7ed8b28cd))

# [1.26.0](https://github.com/gorules/jdm-editor/compare/@gorules/jdm-editor@1.25.0...@gorules/jdm-editor@1.26.0) (2024-12-03)

**Note:** Version bump only for package @gorules/jdm-editor

# [1.25.0](https://github.com/gorules/jdm-editor/compare/@gorules/jdm-editor@1.24.0...@gorules/jdm-editor@1.25.0) (2024-12-03)

### Features

- graph diff ([#118](https://github.com/gorules/jdm-editor/issues/118)) ([222c691](https://github.com/gorules/jdm-editor/commit/222c69103eb1edc0c3970f683db54a1d0f5ac50c))

# [1.24.0](https://github.com/gorules/jdm-editor/compare/@gorules/jdm-editor@1.23.3...@gorules/jdm-editor@1.24.0) (2024-11-29)

### Bug Fixes

- blinking on hover and add better exports for esm ([#113](https://github.com/gorules/jdm-editor/issues/113)) ([5a65f41](https://github.com/gorules/jdm-editor/commit/5a65f4116869f781cd63a9f77d0cb5fd9fe592f3))
- formatting ([e729347](https://github.com/gorules/jdm-editor/commit/e729347ede15e7f0c67f0cc3715e4ebb833a83b4))

### Features

- update completion.json for trim() ([#123](https://github.com/gorules/jdm-editor/issues/123)) ([2da863c](https://github.com/gorules/jdm-editor/commit/2da863c8e458c90418986da78274f07ce67ad24b))

## [1.23.3](https://github.com/gorules/jdm-editor/compare/@gorules/jdm-editor@1.23.2...@gorules/jdm-editor@1.23.3) (2024-11-15)

### Bug Fixes

- optional wasm in function ([#115](https://github.com/gorules/jdm-editor/issues/115)) ([c51daec](https://github.com/gorules/jdm-editor/commit/c51daec2a3156465d07834d11499a57a0bb1a97b))

## [1.23.2](https://github.com/gorules/jdm-editor/compare/@gorules/jdm-editor@1.23.1...@gorules/jdm-editor@1.23.2) (2024-11-14)

### Bug Fixes

- add default for exports field ([0170f17](https://github.com/gorules/jdm-editor/commit/0170f177d5b0b0fdaad23a98907fb1aa436da3d7))

## [1.23.1](https://github.com/gorules/jdm-editor/compare/@gorules/jdm-editor@1.23.0...@gorules/jdm-editor@1.23.1) (2024-10-30)

### Bug Fixes

- settings input field value ([#112](https://github.com/gorules/jdm-editor/issues/112)) ([f26a5e4](https://github.com/gorules/jdm-editor/commit/f26a5e4c3b141a9758bd2a4cfaf43f91ba1dcab6))

# [1.23.0](https://github.com/gorules/jdm-editor/compare/@gorules/jdm-editor@1.22.2...@gorules/jdm-editor@1.23.0) (2024-10-27)

### Features

- improve graph performance ([#111](https://github.com/gorules/jdm-editor/issues/111)) ([1b84189](https://github.com/gorules/jdm-editor/commit/1b841895242c01013c50a53dc26c12f39dff2d7a))

## [1.22.2](https://github.com/gorules/jdm-editor/compare/@gorules/jdm-editor@1.22.1...@gorules/jdm-editor@1.22.2) (2024-10-25)

### Bug Fixes

- default schema value ([#110](https://github.com/gorules/jdm-editor/issues/110)) ([f810ec0](https://github.com/gorules/jdm-editor/commit/f810ec035dbf7ba716f4549634ae618d4bf678e2))

## [1.22.1](https://github.com/gorules/jdm-editor/compare/@gorules/jdm-editor@1.22.0...@gorules/jdm-editor@1.22.1) (2024-10-24)

### Bug Fixes

- export import schema fix ([#109](https://github.com/gorules/jdm-editor/issues/109)) ([8f03bbf](https://github.com/gorules/jdm-editor/commit/8f03bbfcd78142335cf30721797237fdf435f973))
- node schema update ([#108](https://github.com/gorules/jdm-editor/issues/108)) ([9607572](https://github.com/gorules/jdm-editor/commit/96075729a3a5266168f388a399e244e47ac30b93))

# [1.22.0](https://github.com/gorules/jdm-editor/compare/@gorules/jdm-editor@1.21.0...@gorules/jdm-editor@1.22.0) (2024-10-24)

### Features

- performance optimisations ([#106](https://github.com/gorules/jdm-editor/issues/106)) ([ab1727a](https://github.com/gorules/jdm-editor/commit/ab1727a5a43962ca17259d08cd209826b8e28f2c))

# [1.21.0](https://github.com/gorules/jdm-editor/compare/@gorules/jdm-editor@1.20.5...@gorules/jdm-editor@1.21.0) (2024-10-23)

### Features

- passthrough nodes ([#105](https://github.com/gorules/jdm-editor/issues/105)) ([18b61db](https://github.com/gorules/jdm-editor/commit/18b61dbdc367600f9caa18c0b558a444320ae044))

## [1.20.5](https://github.com/gorules/jdm-editor/compare/@gorules/jdm-editor@1.20.4...@gorules/jdm-editor@1.20.5) (2024-10-17)

### Bug Fixes

- incorrect type cache ([#102](https://github.com/gorules/jdm-editor/issues/102)) ([606e129](https://github.com/gorules/jdm-editor/commit/606e1296ef03f703a08e27a3a1c1dd245a6b6b5c))

## [1.20.4](https://github.com/gorules/jdm-editor/compare/@gorules/jdm-editor@1.20.3...@gorules/jdm-editor@1.20.4) (2024-10-16)

### Bug Fixes

- inferred types ([#101](https://github.com/gorules/jdm-editor/issues/101)) ([1f9d792](https://github.com/gorules/jdm-editor/commit/1f9d792ac798ff58b0c326baf93295a380bedde2))

## [1.20.3](https://github.com/gorules/jdm-editor/compare/@gorules/jdm-editor@1.20.2...@gorules/jdm-editor@1.20.3) (2024-10-16)

### Bug Fixes

- improve graph performance ([#100](https://github.com/gorules/jdm-editor/issues/100)) ([081d8f2](https://github.com/gorules/jdm-editor/commit/081d8f22bfe43db3ee1e997e98db97830a0aab57))

## [1.20.2](https://github.com/gorules/jdm-editor/compare/@gorules/jdm-editor@1.20.1...@gorules/jdm-editor@1.20.2) (2024-10-15)

### Bug Fixes

- outputs error ([#97](https://github.com/gorules/jdm-editor/issues/97)) ([015035c](https://github.com/gorules/jdm-editor/commit/015035cd4ccfd220da8342a2fda6a011645b3a47))

## [1.20.1](https://github.com/gorules/jdm-editor/compare/@gorules/jdm-editor@1.20.0...@gorules/jdm-editor@1.20.1) (2024-10-15)

### Bug Fixes

- imports ([#96](https://github.com/gorules/jdm-editor/issues/96)) ([4367d30](https://github.com/gorules/jdm-editor/commit/4367d303b44fb82b5bc537c5682beeb9b3e9ecf3))

# [1.20.0](https://github.com/gorules/jdm-editor/compare/@gorules/jdm-editor@1.19.1...@gorules/jdm-editor@1.20.0) (2024-10-14)

### Features

- add type inference ([#95](https://github.com/gorules/jdm-editor/issues/95)) ([fa59876](https://github.com/gorules/jdm-editor/commit/fa5987668e2ae4c536677022dabc5f94472a34c9))

## [1.19.1](https://github.com/gorules/jdm-editor/compare/@gorules/jdm-editor@1.19.0...@gorules/jdm-editor@1.19.1) (2024-10-11)

### Bug Fixes

- false positive linter warning ([#94](https://github.com/gorules/jdm-editor/issues/94)) ([4eabb40](https://github.com/gorules/jdm-editor/commit/4eabb4081510c3cb5fe7f3321104c5ebedb01be4))

# [1.19.0](https://github.com/gorules/jdm-editor/compare/@gorules/jdm-editor@1.18.2...@gorules/jdm-editor@1.19.0) (2024-10-11)

### Features

- strict code editor ([#93](https://github.com/gorules/jdm-editor/issues/93)) ([849f888](https://github.com/gorules/jdm-editor/commit/849f8888cc2b903aea808e8aa76f21c1aeeb6963))

## [1.18.2](https://github.com/gorules/jdm-editor/compare/@gorules/jdm-editor@1.18.1...@gorules/jdm-editor@1.18.2) (2024-10-09)

### Bug Fixes

- function output type ([#92](https://github.com/gorules/jdm-editor/issues/92)) ([8f851ce](https://github.com/gorules/jdm-editor/commit/8f851ce8dab0bb07a393e044bd2e2b3881831cd2))

## [1.18.1](https://github.com/gorules/jdm-editor/compare/@gorules/jdm-editor@1.18.0...@gorules/jdm-editor@1.18.1) (2024-10-04)

### Bug Fixes

- codemirror keymap ([#91](https://github.com/gorules/jdm-editor/issues/91)) ([2f05c46](https://github.com/gorules/jdm-editor/commit/2f05c467d6afe130becf927ed2bf948178972692))

# [1.18.0](https://github.com/gorules/jdm-editor/compare/@gorules/jdm-editor@1.17.2...@gorules/jdm-editor@1.18.0) (2024-10-01)

### Bug Fixes

- function type signature ([18b917f](https://github.com/gorules/jdm-editor/commit/18b917f028904910271ce0ba06802eba1f27396c))
- improve handle styles, fix intellisense for some nodes ([#89](https://github.com/gorules/jdm-editor/issues/89)) ([57465e2](https://github.com/gorules/jdm-editor/commit/57465e268c053241cf4d88c9fe8f8155b4dfb584))
- storybook ([9d463ff](https://github.com/gorules/jdm-editor/commit/9d463ff642370023841956167255a8c106996223))
- storybook components ([40e8d97](https://github.com/gorules/jdm-editor/commit/40e8d977514d222b49c7584dbf7a53a252ce8146))

## [1.17.2](https://github.com/gorules/jdm-editor/compare/@gorules/jdm-editor@1.17.1...@gorules/jdm-editor@1.17.2) (2024-09-23)

**Note:** Version bump only for package @gorules/jdm-editor

## [1.17.1](https://github.com/gorules/jdm-editor/compare/@gorules/jdm-editor@1.17.0...@gorules/jdm-editor@1.17.1) (2024-09-23)

### Bug Fixes

- improve intellisense ([#87](https://github.com/gorules/jdm-editor/issues/87)) ([7e9631b](https://github.com/gorules/jdm-editor/commit/7e9631b28bbe451e10cbd0050fb88ac8692c7acf))

# [1.17.0](https://github.com/gorules/jdm-editor/compare/@gorules/jdm-editor@1.16.1...@gorules/jdm-editor@1.17.0) (2024-09-23)

### Features

- intellisense ([#86](https://github.com/gorules/jdm-editor/issues/86)) ([63f939a](https://github.com/gorules/jdm-editor/commit/63f939a1a06bdeef1f647bcccc9b7a18c2e956c1))

## [1.16.1](https://github.com/gorules/jdm-editor/compare/@gorules/jdm-editor@1.16.0...@gorules/jdm-editor@1.16.1) (2024-09-21)

### Bug Fixes

- http module types ([#85](https://github.com/gorules/jdm-editor/issues/85)) ([ca496c1](https://github.com/gorules/jdm-editor/commit/ca496c113f799baea0efa6ee71dd72b46cb9be5e))

# [1.16.0](https://github.com/gorules/jdm-editor/compare/@gorules/jdm-editor@1.15.1...@gorules/jdm-editor@1.16.0) (2024-09-16)

### Features

- editor restyle ([#82](https://github.com/gorules/jdm-editor/issues/82)) ([12d4913](https://github.com/gorules/jdm-editor/commit/12d4913da2000ddd12be7c0f4af0d42706adfd8d))

## [1.15.1](https://github.com/gorules/jdm-editor/compare/@gorules/jdm-editor@1.15.0...@gorules/jdm-editor@1.15.1) (2024-09-11)

### Bug Fixes

- code editor type in decision table ([#81](https://github.com/gorules/jdm-editor/issues/81)) ([91e082d](https://github.com/gorules/jdm-editor/commit/91e082d4f395ce986ecbc873b01cecdc2b35c24f))
- use correct value prop for boolean fields ([#83](https://github.com/gorules/jdm-editor/issues/83)) ([e5993f5](https://github.com/gorules/jdm-editor/commit/e5993f55723d11407b8f79fc61979454cdb565dd)), closes [#79](https://github.com/gorules/jdm-editor/issues/79)

# [1.15.0](https://github.com/gorules/jdm-editor/compare/@gorules/jdm-editor@1.14.0...@gorules/jdm-editor@1.15.0) (2024-08-30)

### Features

- compact mode ([#78](https://github.com/gorules/jdm-editor/issues/78)) ([efd4536](https://github.com/gorules/jdm-editor/commit/efd4536b966c34d7f0070fb56eaa349a984b125d))

# [1.14.0](https://github.com/gorules/jdm-editor/compare/@gorules/jdm-editor@1.13.0...@gorules/jdm-editor@1.14.0) (2024-08-08)

### Features

- allow name customisation ([#77](https://github.com/gorules/jdm-editor/issues/77)) ([fd2aa01](https://github.com/gorules/jdm-editor/commit/fd2aa0119f1bd0693a684e97707fc91ef90ba118))

# [1.13.0](https://github.com/gorules/jdm-editor/compare/@gorules/jdm-editor@1.12.0...@gorules/jdm-editor@1.13.0) (2024-08-08)

### Features

- minor updates ([#76](https://github.com/gorules/jdm-editor/issues/76)) ([b45ac57](https://github.com/gorules/jdm-editor/commit/b45ac57420c0b2bb7c0c52d50cd32167e3643bfd))

# [1.12.0](https://github.com/gorules/jdm-editor/compare/@gorules/jdm-editor@1.11.1...@gorules/jdm-editor@1.12.0) (2024-08-07)

### Features

- template string ([#75](https://github.com/gorules/jdm-editor/issues/75)) ([89dacc2](https://github.com/gorules/jdm-editor/commit/89dacc25d2d647260a059a1e57aefdb9f905d20d))

## [1.11.1](https://github.com/gorules/jdm-editor/compare/@gorules/jdm-editor@1.11.0...@gorules/jdm-editor@1.11.1) (2024-07-29)

### Bug Fixes

- add node parse issue ([d117c87](https://github.com/gorules/jdm-editor/commit/d117c87fa905c5c76790f2d3483be5449a897712))

# [1.11.0](https://github.com/gorules/jdm-editor/compare/@gorules/jdm-editor@1.10.0...@gorules/jdm-editor@1.11.0) (2024-07-29)

### Features

- decision model schema ([#66](https://github.com/gorules/jdm-editor/issues/66)) ([6babdbe](https://github.com/gorules/jdm-editor/commit/6babdbe3a1c25e1b1f59ce121db959b84f2eeb07))

# [1.10.0](https://github.com/gorules/jdm-editor/compare/@gorules/jdm-editor@1.9.0...@gorules/jdm-editor@1.10.0) (2024-07-16)

### Features

- function v2 ([#70](https://github.com/gorules/jdm-editor/issues/70)) ([695ba61](https://github.com/gorules/jdm-editor/commit/695ba6195a000072787a39efb59be43ae350db9c))

# [1.9.0](https://github.com/gorules/jdm-editor/compare/@gorules/jdm-editor@1.8.0...@gorules/jdm-editor@1.9.0) (2024-07-04)

### Features

- extensible code editor ([#65](https://github.com/gorules/jdm-editor/issues/65)) ([e349c75](https://github.com/gorules/jdm-editor/commit/e349c753b5ece674c674caa3e8dfcd546f943754))

# [1.8.0](https://github.com/gorules/jdm-editor/compare/@gorules/jdm-editor@1.7.4...@gorules/jdm-editor@1.8.0) (2024-07-04)

### Features

- update function definitions p1 ([#63](https://github.com/gorules/jdm-editor/issues/63)) ([be2a940](https://github.com/gorules/jdm-editor/commit/be2a940f474702746b8331077a42932f34139d03))

## [1.7.4](https://github.com/gorules/jdm-editor/compare/@gorules/jdm-editor@1.7.3...@gorules/jdm-editor@1.7.4) (2024-06-26)

### Bug Fixes

- stop drop propagation ([#60](https://github.com/gorules/jdm-editor/issues/60)) ([dc50f55](https://github.com/gorules/jdm-editor/commit/dc50f5561f2852b8bf706d5dd11a18bc072f9881))

## [1.7.3](https://github.com/gorules/jdm-editor/compare/@gorules/jdm-editor@1.7.2...@gorules/jdm-editor@1.7.3) (2024-06-06)

### Bug Fixes

- graph disabled state ([#58](https://github.com/gorules/jdm-editor/issues/58)) ([ab83b67](https://github.com/gorules/jdm-editor/commit/ab83b67b84280312da1db88e5d23b5c7a41d1709))

## [1.7.2](https://github.com/gorules/jdm-editor/compare/@gorules/jdm-editor@1.7.1...@gorules/jdm-editor@1.7.2) (2024-05-24)

### Bug Fixes

- command bar paddding ([#57](https://github.com/gorules/jdm-editor/issues/57)) ([e52bd5a](https://github.com/gorules/jdm-editor/commit/e52bd5a3bbc38c493da4cf098c7414ef8a63fd31))

## [1.7.1](https://github.com/gorules/jdm-editor/compare/@gorules/jdm-editor@1.7.0...@gorules/jdm-editor@1.7.1) (2024-05-24)

### Bug Fixes

- expression trace target ([#55](https://github.com/gorules/jdm-editor/issues/55)) ([17189a3](https://github.com/gorules/jdm-editor/commit/17189a36a03e12cd86575b736ab8011ed7e32016))

# [1.7.0](https://github.com/gorules/jdm-editor/compare/@gorules/jdm-editor@1.6.1...@gorules/jdm-editor@1.7.0) (2024-05-24)

**Note:** Version bump only for package @gorules/jdm-editor

## [1.6.1](https://github.com/gorules/jdm-editor/compare/@gorules/jdm-editor@1.6.0...@gorules/jdm-editor@1.6.1) (2024-05-24)

### Bug Fixes

- expression trace styles ([#53](https://github.com/gorules/jdm-editor/issues/53)) ([0999786](https://github.com/gorules/jdm-editor/commit/09997867fec92f9a22e12ceac47ddabcdb106576))

# [1.6.0](https://github.com/gorules/jdm-editor/compare/@gorules/jdm-editor@1.5.2...@gorules/jdm-editor@1.6.0) (2024-05-23)

### Features

- expression trace ([#48](https://github.com/gorules/jdm-editor/issues/48)) ([615d156](https://github.com/gorules/jdm-editor/commit/615d156d2e7c60d79294b70f50b3dda451708150))

## [1.5.2](https://github.com/gorules/jdm-editor/compare/@gorules/jdm-editor@1.5.1...@gorules/jdm-editor@1.5.2) (2024-05-17)

### Bug Fixes

- code editor styling ([#45](https://github.com/gorules/jdm-editor/issues/45)) ([3c79f89](https://github.com/gorules/jdm-editor/commit/3c79f8988e7ba7aeed4467e89dc75443f747fa02))

## [1.5.1](https://github.com/gorules/jdm-editor/compare/@gorules/jdm-editor@1.5.0...@gorules/jdm-editor@1.5.1) (2024-05-07)

### Bug Fixes

- simulate expose ([#44](https://github.com/gorules/jdm-editor/issues/44)) ([dcce5d8](https://github.com/gorules/jdm-editor/commit/dcce5d8b20c9290bb82668f2a230cc7c6b06a912))

# [1.5.0](https://github.com/gorules/jdm-editor/compare/@gorules/jdm-editor@1.4.3...@gorules/jdm-editor@1.5.0) (2024-05-07)

### Features

- panels rework ([#42](https://github.com/gorules/jdm-editor/issues/42)) ([c03c122](https://github.com/gorules/jdm-editor/commit/c03c122a1783597d99e37ce06dded5846964481e))

## [1.4.3](https://github.com/gorules/jdm-editor/compare/@gorules/jdm-editor@1.4.2...@gorules/jdm-editor@1.4.3) (2024-04-29)

### Bug Fixes

- add README to jdm-editor package ([44515c3](https://github.com/gorules/jdm-editor/commit/44515c3f6586d29d7a90c008a5abd126e828dc22))

## [1.4.2](https://github.com/gorules/jdm-editor/compare/@gorules/jdm-editor@1.4.1...@gorules/jdm-editor@1.4.2) (2024-04-29)

### Bug Fixes

- excel import ([#40](https://github.com/gorules/jdm-editor/issues/40)) ([61b7b8b](https://github.com/gorules/jdm-editor/commit/61b7b8bdd79615b9aa30f859ef0c7e9b50cff691))

## [1.4.1](https://github.com/gorules/jdm-editor/compare/@gorules/jdm-editor@1.4.0...@gorules/jdm-editor@1.4.1) (2024-04-26)

### Bug Fixes

- custom node styles ([#39](https://github.com/gorules/jdm-editor/issues/39)) ([7171a98](https://github.com/gorules/jdm-editor/commit/7171a982bc0b1d0a27009dd311e9c5f94684c7b2))

# 1.4.0 (2024-04-26)

### Features

- code editor ([#34](https://github.com/gorules/jdm-editor/issues/34)) ([2964e8e](https://github.com/gorules/jdm-editor/commit/2964e8ed20d422c65d8eefdad92d08eae2665913))

# [1.3.0-beta.2](https://github.com/gorules/jdm-editor/compare/@gorules/jdm-editor@1.3.0-beta.0...@gorules/jdm-editor@1.3.0-beta.2) (2024-04-22)

### Bug Fixes

- editor ([f7daf72](https://github.com/gorules/jdm-editor/commit/f7daf72270d0ea4db1e87737f56aa0166e77f13f))

# 1.3.0-beta.0 (2024-04-20)

### Bug Fixes

- lint ([67c27d9](https://github.com/gorules/jdm-editor/commit/67c27d90e097597105df09db290640b8cf34f763))

### Features

- code editor ([6448cbe](https://github.com/gorules/jdm-editor/commit/6448cbeaabe4cd3c7258bf40244972efe507a4ee))
