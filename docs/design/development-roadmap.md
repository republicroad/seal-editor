# seal-editor 后续开发计划（v1.1.0 基线，2026-09-24）

> **分工裁决（宿主 2026-09-24）**：seal-editor 仓的后续开发由 seal-editor 项目内的会话承接；
> 旧仓 republicroad/jdm-editor（reui 线）转入独立创新探索——实验成果按需回流，
> 两仓均保留上游 fork 形态作为人才梯队培养场。
>
> 本文档为 seal-editor 主线计划；文末保留 v1.0 分叉前的历史工作流记录（WS1–WS6，
> 其中 velocity/ip2region 已按裁决转移 verdict 仓）。

## 当前规划 v2（2.0.0 之后：前沿探索期，2026-10-30；2026-10-31 修订至 2.2.1 终态）

> 2.0.0 已发版（破坏性窗口收官）。开发节奏转入慢速探索期——**双通道驱动**：
> 反馈通道（verdict 实际使用的第一手信号）+ 灵感通道（业界前沿对标）。
> 每批 ≤1 天、故事先行（9009 demo）+ 契约测试；不再攒大窗口——
> semver 常规化：feat→minor、fix→patch 随批即发，BREAKING 攒 3.0 窗口。
>
> **主题装配线（ADR-025）已全链收官**：M1 theme 透传口（2.1.0）→ M2 自持岛根 +
> seeds 透传（2.2.0）→ h-full 高度链补丁（2.2.1，latest）→ M3 表面 token 硬约束 +
> M4 appshell 显式下传（appshell 2.2.0）全部在架。npm 终态：kernel 2.2.1 /
> appshell 2.2.0。ADR-025 ✅ verdict 评审三处回执已签收（2026-11-25，随 2.3.0
> 消费验收）流转 accepted——见 ADR §8 实施回执。
> （semver 铁律随 2.1.1 倒挂事故入档：已发 X.Y.0 后修复必走 X.Y.z。）

### 通道一 · 反馈驱动（信号池，等触发不主动）

1. **verdict 2.2.x 随版接入陪跑**（最高优先级信号源）——宿主侧动作清单：
   升依赖 ^2.2.1 → 撤 `.seal-root .seal-root{height:100%}` 高度桥 → 撤外包
   JdmConfigProvider（改走 theme prop）→ #app 深空底一行修；我方承接：
   ADR-025 评审三处回执（贴边布局兼容 / system 缺省取舍 / 嵌套岛幂等）与
   迁移摩擦收集（diagnostics / parameterOptions / diffBaseline / resetHistory 顺手度）
   **✅ 全部闭环（2026-11-25，verdict 2.3.0 消费批）**——依赖升 ^2.3.0、defaultHeader
   接入（onBack/onOpenHistory/headerTitle）、三处兜底 UI 撤除、ADR-025 accepted；
   迁移摩擦反馈随首批真实使用回填
2. 类型阻断连线（铁律 5 最后缺口）——等真实案例，形态按频率定
3. presence 展示位——宿主 overlay 方案若不敷再评估原生位
4. 多标签并发（Web Locks / BroadcastChannel）——auto-persist 二阶段
   （基建已随 appshell 1.9.0 在架：controller / useAutoPersist / SyncStatusBadge / CONFLICT 三选）
5. IndexedDB 本地草稿——离线草稿恢复（auto-persist 二阶段候选，适配器已在架）
6. AI copilot / subflow / shadow——触发制原表

### 通道二 · 灵感驱动（前沿探索池，每主题三步：对标 survey → 9009 demo → 裁断后实施）

1. **dt/expression 行级 diff 预览**（唯一已勘定设计的特性批，~1 天）——节点卡内容
   预览 + `_diff` 行标记；数据层已备（规格 getDiffContent 已出行级），缺节点卡渲染
2. **AI 协同编辑**——规则/测试用例生成的编辑器内嵌形态（ai-chat Docked Assistant
   基座已勘）；业界 DSL 编辑器 copilot 模式 survey 先行
3. **workflow 双模式**（north star 长期线）——decision flow 之外的编排形态编辑模型
   （n8n / Temporal / Inngest 对标 survey 先行）
4. **画布交互前沿**——smart guides 对齐参考线、套索选择、minimap 交互深化、
   触控/手写笔（tldraw / excalidraw 对标）
5. **schema 驱动检查器深化**——完全 schema-driven settings（条件显隐/联动校验）
6. **画布轻协作语义**——评论钉（Figma comment pins 形态）与注释框的关系重塑

### 常备小批菜单（随手批，均 ≤0.5 天）

- dt Description 列 auto-size（已 survey 待裁断）
- parameterOptions 方案 B（异步回调 + `x-dynamic-options` schema 约定）
- 诊断面板条目导出（markdown / JSON）
- parameterOptions 9009 演示故事（验收可视化）

### 治理

- kb 时间线按月续写（`kb/tech/git/seal-editor-dev-timeline-847960106.md`；10 月节待续——
  2.0.0/2.1.x/2.2.x 密集发版月）
- 不可撤回决策继续走 ADR；触发制清单维持「等外部信号，不主动」
- 旧 plan 文件处置：auto-persist 基建已随 appshell 1.9.0 发版（controller/徽标/测试
  全套在架），其 plan 会话遗留件不再执行

### 已收官批次（2026-10-31，详情见各 CHANGELOG）

主题装配四连发：2.1.0（M1 theme 透传口 / color-scheme 岛根声明 / monaco 包装器
统一解析）→ 2.2.0（M2 自持岛根 / seeds 透传 / storybook color-scheme；appshell
2.2.0 M4 显式下传）→ 2.1.1（误发，已被 2.2.1 取代为 latest）→ **2.2.1（h-full
高度链修复，latest）**。M3 硬约束（style-debt hardcoded-bg 预算 0）随 2.2.0 批落地。
ADR-025 评审三处 ✅ 回执签收流转 accepted（2026-11-25，verdict 2.3.0 消费批——ADR §8 实施回执）。

### navbar-5 默认头部批（已发版 2026-11-09 → kernel/appshell 2.3.0，edac55bb+双 tag）

灵感通道三步法首例全流程闭环（reui 复查 → navbar-5 形态参照入册 → 用户裁断落地）。
发版含三件：①主批=kernel `enabled` 类型面 + DefaultShellHeader（navbar-5 五件套，
defaultHeader opt-in）+ 七头部回调；②Test Run 直跑改造（n8n Execute Workflow 模式：
resolveSimulatorInput examples[0] → 直跑 → 面板自动开 + Request 回填；三钮分层=
header 快跑/侧栏详查/面板重跑）；③浮层透明系统性修复（自持岛根 anchor 解析盲区 +
appshell ui 五组件 Portal 挂岛 + skinned 外层 Provider）。门禁 kernel 690/appshell
249 全绿；npm 双包 latest=2.3.0（canary/smoke 全过）。（原「已实施待验收」节详情并此。）

灵感通道三步法首例全流程闭环（reui 复查 → navbar-5 形态参照入册 → 用户裁断落地）：
kernel `DecisionGraphType.enabled?: boolean` 类型面（引擎忽略，宿主解释语义）+
appshell **DefaultShellHeader**（back link + enabled Switch + History + Test Run
主钮 + more 菜单 Export/Duplicate/Delete），`defaultHeader` opt-in（缺省 false=
今日零变化；槽位在场时槽位形态优先，ADR-008 L1 不动）；Test Run 无 simulateHandler
时诚实禁用（防静默失效）；enabled 翻转走 handleGraphChange 全链（autoPersist 同轮
保存）。门禁全绿（双包 tsc / appshell 246 / kernel 686 零回归 / style-debt /
双包 lint），9009 验收故事在架（Appshell/DefaultShellHeader 四形态 +
Integration/DefaultHeaderNavbar5）。reui-optimization-backlog.md 2026-11-04 复查
（flow 零更新；+20 blocks=chart-34 运行胶囊条带 / gantt-3 Agent Playbook /
navbar-5 三处形态参照入册）同车待提交。

### customFunctions 特性族三批规划（2026-12-09 用户全项裁断：O1-O5 + cf 全件 + 实例复制 + 单实例试跑）

verdict 契约提案（O1-O5）+ cf 面板优化全件 + 用户新增两项（实例复制/单实例试跑），
总 ~3.5-4 天超单批纪律——拆三批连发（semver 随批即发，kernel 单包）：

#### 批 1 · 2.4.0 契约防坑 + 实例管理（~1 天）

- **O1 类型化**：custom-function-schema.ts 导出 `CustomFunctionNamespace` /
  `CustomFunctionTool`（name + tools[]，tool 含 parameters/returns/description），
  替换三处 any；barrel 导出；d.ts 注明与 customNodes 的关系（同端点异形态不可混用——
  verdict 踩坑点）
- **O2 文档**：README「Host catalogs」节（对照表 + 正确形态 JSON + 踩坑提示）
- **O3 形态告警**：resolveFunctionScope 入口——条目缺 tools 静默贡献 0 条时 dev warn；
  三种空态归因（prop 未传 / 空数组 / 条目缺 tools）区分
- **O4 空态文案分离**：InstanceEditor「未提供」vs「已提供但空/形态错」（catalogProvided
  信号随 scope 下传）
- **O5 派生助手**：导出 `customFunctionsFromNamespaces(namespaces)`——宿主从 schema
  端点原始返回直接构造合法目录（verdict 手写映射逻辑可撤）
- **cf-7 实例复制**：Instances 行 duplicate 钮——深拷贝实例，key 自动去重后缀
  （`-copy` / `-2`），kwargs 与 dependsOn 继承，选中新副本；key 冲突由 dup 检测兜底

#### 批 2 · 2.5.0 参数值生命周期（~1-1.5 天，主题内聚：红显/预填/修复/保留/预览）

- **cf-1 行级必填红显**：required ∧ 无值 → 参数行红显 + 头部缺参计数
- **cf-2 schema default 预填**：新增实例按 properties[].default 填充 kwargs
- **cf-3 签名预览**：函数选项 optionRender 两行（函数名 + 参数类型签名摘要 +
  description 截断）——批 1 的 Tool 类型供形态
- **cf-4 drift 一键修复**（用户裁定补值策略）：「按当前签名修复」钮——missing 补
  default（无 default 补**类型缺省值**：string→''、number→0、boolean→false、
  object/array→{}），unrecognized 孤儿清除 + 结果提示（走实例更新通道，undo 可回）
- **cf-5 切函数智能保留**（用户裁定语义）：切函数时**同名参数保留**（同名且同类型才
  保留，类型变则弃），其余丢弃 + 重置计数提示；替换现状 `kwargs: {}` 全清

#### 批 3 · 2.6.0 单实例试跑 + 函数下拉可搜索（~1.5 天）

- **cf-8 单实例试跑**（n8n "Test step" 形态 + run-gate 补参面板，~1.5 天）：
  - 入口（run-gate 补参面板形态，2026-12-09 用户裁断）：「Run instance」钮恒可点——
    闭包无缺值必填直接跑；有缺 → 弹「Run with inputs」补参面板（缺值必填清单跨
    闭包实例分组：实例 key 组 + 参数名/必填星/类型 Tag + 类型感知 literal 控件
    [string input/number/boolean 开关/object JSON textarea]），面板内赋值 → Run
    解锁 → 关面板执行；**持久写入 kwargs**（一个 undo 会话批量回滚，红显联动消退；
    非临时 override——编辑的是文档）；参数区头部「N missing」徽标双入口弹同面板；
    cf-1 红显保留作面板外静态提示
  - **缺参行「从上游引用」chips（2026-12-09 用户问询增补）**：每个缺参行下方列闭包
    上游输出字段 chips，点击写入 reference 信封（`$.key.field` 动态解析，非快照
    literal——n8n 数据映射 pill 同构）；字段清单双源=上游实测输出（outputsByKey）/
    上游 Tool.returns schema 字段（没跑过也能列，来源标注）；分组按**拓扑序**排列
    （上游组在前，数据流顺序补齐）；手输 literal 仍为默认路径
  - reference/expression 自定义输入留参数区（面板只管 literal 快填 + 一键引用）
  - **【12-09 勘定修正】实例流水线是节点内拓扑**（Function 容器节点 content 内的
    expressions 实例链，ADR-015 分层执行在节点内）——「跨节点子图组装」原方案不成立；
    **v1 降级落法**：Run instance = 全图 executeSimulate（examples[0] 输入）+ 结果按
    实例 key 过滤聚焦回显（免开 simulator 面板）+ 前置校验（本实例+dependsOn 链缺参
    枚举禁跑）；**子链截断执行挂引擎勘定后置**（节点内实例子链的截断执行语义需
    引擎/执行边界支持，非编辑器侧可组装）
  - 实施通道已勘定：runInstanceHandler 沿 customFunctions 同款 prop 链下传
    （DecisionGraph props → Wrapper → TabContents → CustomFunctionTable）；
    appshell skinned 层派生适配（simulateHandler 在场时自动剥 .simulation，
    fixturesRunner 派生先例）
  - 变量赋值四类：①literal 用已填值；②reference/expression 引用上游实例 → 闭包内
    上游先跑（拓扑序）输出注入作用域；③引用图输入字段 → simulator 上下文
    （resolveSimulatorInput 复用直跑机制）；④必填缺失 → 前置校验禁跑 + 红显引导
  - 结果就地回显：复用返回值预览区（加「instance run」来源标记），error 红显
  - 三层试跑分工：实例快跑（子链验证）/ header Test Run（全图）/ 面板 Run（全图换输入）
- **cf-6 函数下拉可搜索**：新增 ui combobox 形态（Base UI 无搜索 Select 壳扩展）+
  primitives Select showSearch 接通——verdict 函数库增长的前置投资

批 3 工作量更新：cf-8 含 run-gate 面板 + 上游引用 chips ~1.75 天（原 ~1 天）+ cf-6 ~0.5 天 ≈ 2.25 天。

缓置余项：无（全项已入批）。verdict 回执随批 1：其 draft → accepted，宿主回归测试加
「customFunctions 首条目含 name+tools」形态断言。

### 批 6 · 3.1.0 立案（2026-12-13，verdict 3.0.x 走查交接三 UI 项+知会）

verdict 升 3.0.x 走查交接（存量问题非 3.0 回归，2.9.x/3.0.x dist 逐字节比对同症）：

- **A（fix，kernel）Controls 被 MiniMap 覆盖**：xyflow 缺省同锚 bottom-left 叠放，
  MiniMap 后渲染在上层 → 控制条五钮（缩放/适应/网格/锁定/添加注释）全不可点
  （verdict 生产实测 elementFromPoint 命中 minimap-svg）。修=MiniMap 改 bottom-right
  （xyflow 惯例位）或 Controls 上移样式层——kernel graph.tsx 一行级；验收=
  elementFromPoint 五钮全命中
- **B（feat，kernel+appshell）硬编码英文文案补 i18n**——i18n chunk 哈希 2.9.3/3.0.0
  一致实证「从未进词典」：①头部钮 Test Run/More options/History/Back/Enable graph/
  Graph 页签（defaultHeader+tab）②Components 面板三文案 ③缩放 aria 四条
  （xyflow Controls 定制 aria）④核心节点卡面 displayName+shortDescription
  （Request/Response/Decision table/Expression/JS——数据面，走 meta 覆盖层
  [verdict 已消费 UdfPackMeta.title 同款]或进词典）。对照组已走 i18n 中文正常
  （撤销/整理/锁定/快捷键/诊断/聚焦/自动保存/HTTP 请求等）——en 缺省+zh 翻译，
  en 不回归
- **C（feat，appshell）retention UI**——verdict listVersions 每行已下发
  retention:{autoKeep,manualKeep,pinnedForever}（6be1e94 上产实证），seal-editor
  dist 零命中：①VersionHistoryPanel 页脚按行 retention 渲染（数字读字段不写死，
  套餐调档全站跟随；pinnedForever 语义）②命名保存对话框 tooltip（manualKeep
  桶+钉住永久豁免）
- **D（chore）roster 化石顺手清**——appshell 3.0.1 内置样例目录常量 JSON 仍含
  roster 命名空间+CSS 模块键 rosterRowValue（不影响运行时）

发版：双包 3.1.0（A fix + B/C feat 同 minor）；工作量 ~1-1.5 天。
verdict 侧护栏（web 静态守卫+e2e 目录断言）可作上游回归测试参考。

### 批 6 画布交互增量 · 3.2.0（2026-12-13 落地）

业界画布决策流走查的两项低垂果实（编辑器待开发任务盘点 → 用户点单执行）：

- **#1 边重连**（kernel）：拖动已连边端点改接新目标（xyflow `edgesReconnectable`
  内建交互，仅可编辑态）。`reconnectEdge` store 动作走 pushUndo 四件套（可撤销 +
  模型/RF 视图双写 + onChange 通知宿主）；字段映射 DecisionEdge `sourceId/targetId`
  ↔ xyflow `source/target`。dg-store 测试 +2（语义双写 / undo 进栈恢复）
- **#2 拖动对齐参考线（smart guides）**（kernel）：`helpers/helper-lines.ts` 纯函数
  （8 向对齐：左/水平中/右 × 上/垂直中/下，阈值 5px，尺寸取 xyflow v12 运行时
  measured）+ graph.tsx 拖动路由吸附（多选全体平移同 delta、拖动结束清线、提交语义
  不变——pushUndo/onChange 原路）+ `HelperLines` 渲染组件（flow 坐标→屏幕像素经
  `getViewport()` 换算，z 34=选区层之下、pinned 之上，主题色
  `--seal-color-primary`）。9 用例单测（左/中/右缘、上下缘、阈值外、最近者胜、
  无尺寸跳过、双轴同吸）

门禁：decision-graph+helpers 461 全绿 + 双包 tsc + prettier。发版：kernel 3.2.0
单包（feat minor；appshell peer `^3.0.0` 已覆盖、无改动不随发）。画布交互池余项：
套索选择、minimap 交互深化（探索池立案不变）。

### 内置节点汉化批 · 双包 3.3.0（2026-12-14，verdict 终审定稿）

verdict 用户终审 21 键（A 核心节点 12+B 页签头部 3+C 缩放 4+D 杂项 2）落词典并接
t()。对 verdict dev-plan 草案的评审修正：①计数 21 非 22；②版本前提过时（3.2.0
已发）且本批含 API 变化 → 双包 3.3.0 非 3.1.2 patch；③硬编码清单漏 MiniMap aria
与 pressEnter（xyflow 内建 a11y 经 `ariaLabelConfig` prop 汉化，非普通 DOM）；
④More options 原是 appshell 硬编码（批 6 漏网）；⑤displayName 直读 4 处收全
（画布卡/配置面板标题/组件面板卡/⌘K——草案未列第四处）。

实落方案：`NodeSpecification.displayNameKey/descriptionKey` 可选字段 +
`resolveSpecificationDisplayName/ShortDescription` 共享 resolver（custom 节点名=
用户数据不译）；xyflow `ariaLabelConfig` 七键映射（controls 容器/三钮/minimap/
node.a11yDescription default+keyboardDisabled——pressEnter 长短两版同收审定简化
译文「按回车或空格选中」）；键名归位=旧 `dg.zoom*`/`dg.minimap`/`shell.enableGraph`
/`shell.moreOptions`（死键）删除。待核两键结论：Enable graph=shell.enableGraph 已
有且 zh=「启用决策图」与审定一致；Mini Map=dg.minimap 已有且 zh=「小地图」一致——
迁移键名不改语义。测试：resolver 单测×2 + locale=zh-CN 组件渲染断言（六节点
name+desc 审定译文+搜索框）+ en 缺省回归锚——kernel 713 全绿 + appshell 249 绿 +
双包 tsc。发版：双包 3.3.0 同批（appshell 头部钮词条化同 minor）。verdict 侧
Phase 2 锚=caret ^3.3.0，指纹词条（决策图/画布工具/字段映射/条件分支/按条件路由）。

### 批 7 · 行级 diff 复勘（2026-12-14，销案：上游零实做）

11-25 立案「行级 diff 缺消费接线非渲染」的 3.4.0 现状复验——**结论维持成立但
缺口在宿主，上游无实做项**：

- **渲染/计算面全就绪**（3.x 历批已落）：画布 diff 染色（`diffBaseline` prop →
  `calculateDiffGraph` → decision-node `_diff` 元数据）/ VersionHistoryPanel 双
  diff prop（`diffs`[GraphDiff 结构摘要] + `diffContents`[行级 unified patch]）/
  `computeGraphDiff` kernel 公开导出 / `computeUnifiedPatch` 计算与渲染 + 测试
- **缺口=verdict 生产未传双 prop**（apps/web 零命中）——面板展开条目永远不出
  结构摘要与行级视图。接线必然在宿主（每版图 JSON 只有 listVersions 拿得到）
- **上游收尾（随批 8 发）**：appshell 公开导出 `computeUnifiedPatch` +
  `UnifiedPatchResult`/`DIFF_LINE_GUARD`/`DIFF_CONTEXT_LINES`——宿主接线工具面
  齐备。verdict 接线指引：listVersions 相邻版本对 → kernel `computeGraphDiff`
  （diffs）+ appshell `computeUnifiedPatch`（diffContents）→ 双 prop 下发

后续：行级 diff 项从批序列销案；宿主接线验收归 verdict 会话。

### 开发批次序列（2026-12-09 排程）

- **批 0 · 2.3.1 patch（立即）**：浮层定位回归修复（.seal-root position:relative——
  12-09 verdict 函数下拉远飘实证，代码+回归钉已就绪待提交）；docs 三批规划随车
- **批 1 · 2.4.0 契约防坑 + 实例管理**（~1 天）：O1-O5 + cf-7 实例复制
- **批 2 · 2.5.0 参数值生命周期**（~1-1.5 天）：cf-1 红显 / cf-2 default 预填 /
  cf-3 签名预览 / cf-4 drift 修复 / cf-5 切函数智能保留
- **批 3 · 2.6.0 试跑 + 补参面板 + 搜索**（~2.25 天）：cf-8 单实例试跑（run-gate
  补参面板 + 上游引用 chips）+ cf-6 可搜索下拉
- **批 4 · 2.7.0 行级 diff 消费接线**（~0.5 天）：parseUnifiedDiff + getRowStatus
  铺到节点卡预览（独立特性族，可穿插于批 2/3 之间）

跨批持续：verdict 随版陪跑（每批上架随验证：2.3.1 定位修复立即受益；批 1 cf 契约
防坑一并验证；2.3.0 defaultHeader / 撤三兜底 / ADR-025 评审三处 → accepted）；
kb 时间线 10/11/12 月节续写（治理）。

### 批 5 · 3.0.0 立案（2026-12-12，verdict-022 UDF 万能容器退役执行——3.0 窗口首个 BREAKING）

verdict-022（accepted：GA 前拆除窗口/生产与示例零存量实证/宿主过滤不可行论证）执行批。
评审结论：**directive 源码级准确可执行**（A/B 锚与仓内实况核对一致、kernel UDF 字面仅
custom-function-schema.ts 一处、FunctionScope.mode 无 kernel 外消费）；**一处系统性约束
directive 未覆盖**=check-pkg-consistency 主版本守卫——appshell 删公开导出为 major 3.0.0、
守卫要求与 kernel 主版本一致 → **双包同发 3.0.0**（kernel legacy 退役本就是 BREAKING，
3.0 窗口立法的首次兑现；3.0.0 后攒下一波 BREAKING）。

- **M1 appshell（A1-A4）**：删 LEGACY_UDF_KIND/legacyUdfPlan/createLegacyUdfNode 三导出
  + useCustomNodes 硬编码追加（面板卡/⌘K/搜索唯一生成源）；守卫测试=useCustomNodes 输出
  ≡ schemaToCustomNodes(schema) 恒等
- **M2 kernel（B1/B2/B4）**：resolveFunctionScope 删 legacy 分支与 LEGACY_CUSTOM_FUNCTION_KIND；
  B2 实施时按实况裁决 free 收口形态（倾向=kind 不命中 namespace 一律 unsupported+orphanKind
  提示，free 仅保留作无 kind 降级）；FunctionScope 类型收口；单测重写（scoped 命中/orphan
  降级两路，删 legacy 断言）
- **M3 扫尾守卫**：四符号全仓 grep 清零（附录 C 保留物白名单对照防误删——scoped 全家/
  EMPTY_EXPRESSIONS_CONFIG/CUSTOM_FUNCTION_GROUP/函数级标记/dedicatedFunctionRegistry/
  migrate-graph/zen-udf）
- **M4 ADR**：seal-editor ADR-026 立法（承接 verdict-022；建模面=纯数据流走边 / 执行面=
  节点内编排的分离立法；组合节点逃生门=触发制引用 verdict-022 五）
- **M4b verdict-022 同步知会（2026-12-11 用户裁断两项）**：①四-保留物条目**维持**
  UDF_FUNC("http_request") 保留（'http' 提议经评审否决：语义降级+撞名风险+业界
  token 两派并存且展示名与 token 分离为业界常态——画布可读性由默认名中文化解决）；
  ②M6 roster→query_list 全链改名并入 3.0（四-保留条目「改名属 cosmetic 另立项」
  的该立项即 M6，非 cosmetic=数据域名混入节点命名的概念修正）——请 verdict 会话
  在 verdict-022 附录/保留条目补记
- **M5 发版**：双包 3.0.0 + verdict 知会（宿主零代码迁移，升级依赖即生效；其侧收尾=
  sample graph 改写细粒度终态示范 + e2e 升「类型不存在」门禁 + namespace-gate UDF
  特判防御性保留 + M4b 两项裁定的 verdict-022 补记）
- **M6 终版（2026-12-13 verdict-022 勘误版+追加裁定取代 12-12 宿主化迁移方案）**：
  verdict-022 追加裁定=**roster 内置节点同批拆除（不迁宿主）**——考古证据链：
  verdict 普查 kind:"roster"=0 / config 含 roster=0 / verdict-009 中性查询节点立法
  已被 verdict-010 名单 v2 资产化实质取代（现役名单建模面=verdict.list scoped 容器卡
  +批次 151 list_match_check 宿主专用节点 spec 双面）——**roster 节点从未承担职责
  （死代码），宿主化迁移方案（kind 同名 spec 保兼容）是多余的敬畏，作废**。
  12-12 接口审查结论仍有效（依赖面勘定=拆除面清单）：删 queryListNode（kind:"roster"）
  / QueryListTab / dedicatedFunctionRegistry 接管条目（functionName:"roster"+
  tester hasProps(['roster'])）/ roster-source.ts（getRosterSource·setRosterSource）/
  index 导出——与 UDF 拆除（A/B）同版执行；动态名单执行链（list_match 工具+
  list-store kind-aware+动态层）不受影响（只拆建模节点不动工具与执行引擎）；
  「名单逻辑由业务方按需实现（自建 pack/verdict.list 域容器）」=verdict-022 追加
  立法原文
- **M8 current_date 专用节点退役（2026-12-12 用户裁断：http/crypto 两节点已够调试）**——
  appshell 删 current-date-node.tsx + dedicatedFunctionRegistry 条目（functionName:
  'current_date'/tester 名称命中）+ 导出；分层拆除：L1 入口死（面板卡/⌘K/搜索消失）/
  L2 运行时=引擎算子 'current_date' 属引擎侧注册（appshell 删 spec 不删算子——存量图
  $call 保留仍可执行，节点卡回落通用容器编辑）；引擎算子删除=verdict 引擎会话另议；
  存量普查项：verdict 生产/示例图 current_date 节点数量（回落体验评估）；
  **引擎侧已退役实证（12-11 勘定）**：verdict apps/api/src/udf/retired-operators.ts
  将 current_date 归 debugui 退役集合（依赖服务器处理时间不可重放——违可重放原则）
  ——appshell 删专用节点=对齐引擎现状（补完 UI 在/算子已退役的不一致）；
  KERNEL_BUILTIN_NAMESPACES 的 current_date 条目同步=verdict 引擎会话确认项
- **M7 业务状态清理：@deprecated 迁移尾巴删除（2026-12-12 「编辑器不保留业务状态」审查新增，3.0 窗口顺车）**——
  全量审查判定（业务状态=依赖宿主后端契约/宿主数据的代码）：唯一真业务状态=roster
  三件套（M6 已裁定迁 verdict ✓）；/api 三缺省（schema/graphs/simulate）为可覆盖
  参考实现非业务；专用节点族 http/crypto/current_date 零后端契约=引擎算子表单投影
  保留（verdict-022 维持）。本项删本仓自有 @deprecated ×3：expression-store
  moveRows 兼容别名 / dt-store JdmUiMode deprecated 类型 / custom-function-schema
  位置数组种子产出器（ADR-015 前形态零消费方）——BREAKING 攒 3.0 立法兑现
- **M6a 专用节点默认名中文化（展示层，2026-12-11 用户裁断 http_request 保留后并入）**：
  roster1→「查询名单 1」、http_request1→「HTTP 1」——画布可读性正解=默认名
  （token 画布不可见）；http_request token **维持 verdict-022 保留裁定**
  （'http' 语义降级+撞名风险；业界 token 两派并存 httpRequest/http、展示名与
  token 分离是业界常态）；2.9.x 小 patch 先行（appshell）
- **工作量更新**：批 5 原 ~1 天 + M6 跨仓改名 ~1-2 天 + M6a ~0.5h（先行独立 patch）
  ≈ 2-3 天（M6a 随 2.9.x 小版先发；M1-M5 拆除 / M6 改名两波提交 3.0.0 一版携带）

### 建议下次会话首批

1. **批 5 · 3.0.0 UDF 退役**（verdict-022 执行，~1 天）——GA 前窗口 BREAKING，接入
   第一波真实客户前的不可逆拆除
2. 批 0 → 批 1 → 批 2 → 批 3 → 批 4 顺序实施（内容见批次序列）

触发制观察项维持：simulator 运行历史深化（chart-34 形态参照——verdict 有运行
历史诉求时升格）。
2. **批 1 · 2.4.0**（O1-O5 + cf-7）——verdict 提案回执随批（其 draft → accepted）
3. 批 2 → 批 3 → 批 4 顺序实施（批 4 = 行级 diff 消费接线，内容见批次序列）

触发制观察项维持：simulator 运行历史深化（chart-34 形态参照——verdict 有运行
历史诉求时升格）。

---

## 0. 起点状态（v1.1.0 基线）〔历史——0.5 节及以下为 1.8~2.0 期规划，已收官〕

- 品牌：`grl-` → `seal-` 全前缀清扫完成（93 文件 ~574 处，含驼峰标识符）；npm 旧包 deprecated 已执行
- 结构：monorepo 三包 —— `packages/seal-editor`（内核，包名 @republicroad/seal-editor，1.1.0 随下次发版）、
  `packages/appshell`（seal-appshell 1.1.0，内核依赖 workspace:^1.1.0）、`packages/zen-udf`（0.6.0 机制包，五域参考实现）
  **〔2026-09-29 更新：ruling 12 后为两包——`packages/zen-udf` 移出本仓（单一源与发布方在 jdm-editor），demo-server 经 npm 消费 `^0.7.0`；两主包已随 1.7.0 发版〕**
- 编辑器能力：ReUI 节点卡（IconTile + 类型 Badge）、悬浮工具栏（R2）、连接线"+"插入（R3）、
  分支路径标签 chip（R4）、停靠检查器（R5）、仿真 run strip（R7）；三形态调用规范
  （数组默认 / $call 命名 / ;; legacy）；Base UI 全栈
- 门禁：Validate 工作流全绿（Build / Test / Type check / Lint / Bundle size / Consumer smoke）
- 关键约束：CI Linux 构建 ~2.5% 大于 Windows 本地——体积预算以 CI 实测校准
  （index.js 695000/172000，style.css 116000/18700）

## 0.5 当前规划（1.8.0 起，2026-09-29 宿主裁定）

1.7.0 已发布（ADR-008 全套：L1 headerSlots + L3 simulationFooter + L2 保存契约 + L4 预算
790000/193000 + L5 目录信封；demo-server zen-udf `^0.7.0`）。ADR-008 现为七项，仅 L6
proposed（L7 已在 jdm-editor 实施，zen-udf 0.8.0）。后续按四轨道推进：

### 轨道 A · ADR-008 收尾 + 依赖刷新（~1 天，执行中）

- L6 目录面板搜索索引容器节点内部工具名（name/title/description），命中展开分组并
  高亮工具卡——已接受（宿主 2026-09-29），归属 appshell 目录面板
- demo-server bump zen-udf `^0.8.0`（L7 decline 语义 + 显式委托）+ 消费端冒烟
- 随 **1.8.0** 发版（L6 是 feature，minor）

### 轨道 B · 函数生态产品化（2–3 天，**待接口协商**）

jdm-editor 已验证的 A1 目录 UI / A2 补全 / A4 deprecated 移植进 kernel/appshell
（组件无状态），叠加治理三件：租户/权限目录过滤接口、deprecated 三处显示
（画布角标/补全/目录）、A3 REPL 面板（端点原型已有）。
**裁定（宿主 2026-09-29）：等与 weaveseal/verdict 协商租户过滤接口形态后启动——[ADR-010](../adr/010-function-catalog-tenant-filter.md) 已于 2026-09-29 双向收敛转 accepted（verdict 六项结论回填 + 本仓确认），HOLD 解除，可启动实施（A1/A2/A4 产品化 + Phase 2 catalogFilter 谓词；Phase 0 过滤为 verdict 侧独立推进）。**



**治理窗落地（2026-09-30，appshell 1.18.0）**：ValidationPanel（集中验证列表 + 跳转，宿主注入校验通道——内核无内置图校验器，demo-server /v1/validate 为参考通道）+ ChangeLogPanel + changeLogEntryFromPersistEvent（设计时变更日志：auto-persist 事件流映射 + migrateGraph 报告/裁决条目由宿主追加；存储归宿主——GraphRecord.extensions 或自有存储）。graph-playground 演示接线（验证/变更日志按钮）。**治理窗（批次 4）完成，四轨道全部收口。**
**可靠性卫生批（2026-09-30，appshell 1.17.0）**：validate 工作流 runner 钉 ubuntu-24.04（ubuntu-latest 2026-10-19 起迁 26，钉版保基线稳定；迁 26 需单独立重测体积预算）；demo-server typecheck + bun test 进 CI 门禁（lerna 口径此前不覆盖 apps）；appshell peer 下限 ^1.8.0 → ^1.10.0（1.12+ hook 接线依赖 kernel 1.9.0 setUdfCompletions、1.13+ 消费 meta——低配内核会运行期 undefined）。
**实施落地（2026-09-29，本批随版）**：A1 FunctionCatalog 组件（appshell，弃用卡 + filter 面）、A2 setUdfCompletions 内核移植 + useCustomNodes hook 内自动接线（宿主零接线）、A4 弃用类型 + 目录卡/补全两面、Phase 2 catalogFilter（过滤面 = 组件面板 + 目录视图；补全/REPL 不跟随，与裁定一致）、专用函数注册表（tester+rank 去硬编码，[dedicated-node-registry-design.md](./dedicated-node-registry-design.md)）+ migrateGraph 版本迁移器。A3 REPL 面板 + demo-server 端点已落地（2026-09-29，[repl-panel-plan.md](./archive/plans/repl-panel-plan.md) §3.5）；origin 徽标已随 ADR-009 #1/#2 跟进落地（appshell 1.13.0）。**轨道 B 全部完成。**

### 轨道 C · D 模式基建 + 治理窗（3–4 天）

**auto-persist 基建已实施（2026-09-29，seal-appshell 1.9.0）**：`useAutoPersist` + `SkinnedDecisionGraph` `autoPersist` prop + 同步徽标 + CONFLICT 三选原语，业界实践对齐（maxWait/no-op 跳过/退避重试/pagehide keepalive），见 `appshell-auto-persist.md`（archive/plans/）§6。原设计内容：

按 [appshell-auto-persist.md](./archive/plans/appshell-auto-persist.md) 实施：AutoPersistController（防抖连续保存 +
baseRevision 乐观锁）→ Saving/Saved/Conflict 状态徽标 → CONFLICT 三选 UX →
多标签页。设计时变更日志挂靠同一持久化事件流。
**裁定（宿主 2026-09-29）：治理窗（批次 4：集中验证面板 + 设计时变更日志）后续
单独安排和设计，不与本轨道捆绑排期**；集中验证面板无持久化依赖，届时可先行。

### 轨道 D · 填缝与背景任务（按需穿插）

- backlog 状态刷新（W1-B 调试器过滤、W1-C 列显隐已完成，划掉对应行）
- spec renderSettings 密度规范（~1 天，触及 spec 面板时顺做）；graph 面板区形态统一（渐进）
- **dt 大表虚拟化：裁定（宿主 2026-09-29）借鉴 jdm-editor 的实现即可**——待其主线
  落地后回流，本仓不先行裁决 DndRows+Virt 三选一
- radix island 分支（playground/radix-island-wip）验证；grid-extensions 上游提交
  ReUI（宿主手动）；velocity §6 核对（等 verdict T1 启动）

### 发布节奏

- **1.8.0** = 轨道 A（L6 + zen-udf `^0.8.0`）
- **1.9.0** 候选 = 轨道 C（auto-persist 基建）；轨道 B 视协商结果并入任一 minor
- 2.0.0 暂无触发条件（无破坏性变更在望）

## 1. 短期（1.0.x → 1.1.x 维护与特性）

### 1.1 R6 dagre 体积评估结论（2026-09-25 实测）

- 实测对象 `@dagrejs/dagre@3.1.1`（ESM 构建，graphlib 已内含、无额外依赖）：`dagre.esm.js`
  **47.4kB raw / 16.5kB gzip**。
- 预算现状：index.js 660.1kB raw / 161.6kB gzip（本地），预算 679kB / 168kB——
  **余量 raw ~19kB / gzip ~6.4kB**。静态引入将同时击穿两条线（47>19、16.5>6.4），
  **静态引入否决**；上调预算否决（为非核心功能给全体用户加 ~10% gzip 预算不成立）。
- **裁决：内核 dynamic import**。自动布局是用户主动触发的动作（一键整理按钮），
  `await import('@dagrejs/dagre')` 按需加载独立 chunk；不做自动布局的宿主与终端用户
  零成本。预算门禁兼容性已确认：`bundle-size.mjs` 按 `size-budgets.json` 清单逐文件
  检查，lazy chunk 天然不入 index.js 口径——落地时给该 chunk 单独立预算
  （建议 raw ≤ 60kB / gzip ≤ 20kB，含 CI Linux ~2.5% 膨胀）保持诚实。
- 否决下沉 appshell：自动布局是内核编辑器的核心可供性，自定义壳的宿主不该失去它；
  且 appshell 无体积门禁，移动债务不加约束。
- **实施修正（2026-09-25 落地时）**：chunk 预算条目实际不需要——dagre 作为常规
  dependency 本就被 vite `external` 规则排除（依赖全部外置的既定哲学），
  `dist/index.js` 保留裸的 `import('@dagrejs/dagre')`，内核产物零 dagre 代码、
  零新 chunk（index.js 仅 +2kB：helper/工具栏/i18n），lazy chunk 由宿主导包器
  自行拆分。落地件：`helpers/auto-layout.ts`（LR 布局 + 实测尺寸回退 + 悬挂边容错）
  + store `autoLayout` action（pushUndo 可撤销 + fitView）+ 侧边工具栏按钮
  （`dg.toolbar.autoLayout` en/zh）+ 4 项单测 + AutoLayout storybook 交互用例
  （打乱布局输入，防 dagre 恒等重排误判）。

| 项 | 说明 | 备注 |
| --- | --- | --- |
| 1.0.1 hotfix 通道 | consumer 反馈走 patch；CI publish 正常（NPM_TOKEN 已配） | 常备 |
| R7 增强 | ✅ 2026-09-25 已落地：run strip 错误码徽章——`SimulationError` 契约新增 `code` 字段，无 code 时退化为紧凑 title + 原生 tooltip（title/message）；两个 storybook 用例（code 徽章 / title 回退） | 完成 |
| storybook Pages 修复 | ✅ 2026-09-24 已修复上线（Pages 启用 + rspress 路径 + 站点落地页，436d5ce/5b19bc1） | 完成 |
| R6 体积评估 | ✅ 2026-09-25 评估完成并落地（结论见 §1.1；dynamic import + 工具栏一键整理已交付，test:storybook 73/73） | 完成 |

## 2. 中期（1.2.0 特性窗口）

- **R4 增强**：✅ 2026-09-25 已落地——`SwitchStatement` 新增 `name` 字段（case 名），switch 节点
  case 行内联输入（compact/list 两变体齐备），输入即镜像到出边 `edge.name`
  （`applyStatementNameToEdges` 纯函数 + store setEdges），分支路径标签芯片即时更新；
  单测 3 项 + SwitchStatementNameLinkage storybook 交互用例（真实浏览器断言芯片文本）
- **R6 dagre 自动布局落地**（按 §1 评估结论）
- **seal-demo 打通**：✅ S1–S3 已完成（2026-09-25）——`apps/seal-demo` 以**精确版本
  从 npm registry 安装**两包（`.npmrc` link-workspace-packages=false 隔离 workspace
  链接，解析锚点验证过 `.pnpm/@republicroad+seal-editor@1.4.0`），双 tab 验证
  kernel（DecisionGraph + 公开 GraphSimulator 组装模拟器）与 appshell
  （SkinnedDecisionGraph + createExecuteSimulate 直连 demo-server）；R4/R6/R7 全部
  在消费形态下可见可用；执行链实测：simulator Run → demo-server /v1/execute →
  zen-udf → 4 节点 run strip 回灌。**消费验证首日即抓到集成漂移**：容器类已品牌化
  为 `.seal-root` 而全部消费文档仍写 `.grl-root`——demo 修复 + 10 篇文档 +
  storybook 装饰器一并纠正。✅ **S4 亦已完成（2026-09-25，就地执行）**：LAN IP 的
  HTTP 即非安全上下文（Chromium 仅豁免 localhost）——ADR-007 第 4 项以硬证据闭环
  （详见 ADR-007 实施清单）。
- **theme token 收尾**：✅ 2026-09-25 已交付——[`docs/theme-tokens.md`](../theme-tokens.md)
  （bridged 10 / 非 bridged 32 键分组 + 注入链路）

## 3. verdict 侧联动（跨仓，由 verdict 会话承接）

> 交接清单已固化：[handoff-verdict-integration.md](./handoff-verdict-integration.md)——
> 四端口 conformance、UDF Pack 契约、model-execute 组装规范、失效广播契约、核对清单。

- velocity（RateStore 接口对齐 + conformance 套件复用）
- ip2region xdb 接入（v4/v6 数据管道，上游 Action 自动更新；链接已实测于路线图 N5）
- seal-demo ↔ model-execute 端到端风控 demo
- 稳定后按裁决开源回流

## 4. 长期（远期裁决已定，届时展开设计）

> **北极星（宿主 2026-09-25）**：编辑器核心当前服务于决策流；**长期目标是 seal-editor
> 同时支持决策流与工作流**（工作流 = 节点暂停并继续执行——zen-engine 现不支持图中
> 暂停/恢复，届时需引擎层扩展或绑定层方案）。P2/P3 是该愿景的组成部分；
> 目前以决策流为核心，细节规划冻结。

- P2 durable 任务：act 类异步副作用的 journal 待执行队列投影（地基：act 语义 + decisionId 幂等已备）
  ——🧜 规划冻结（2026-09-25）：durable 的可行形态 = 自定义节点自行维持全局状态用于判断
  （引擎无暂停/恢复）；候选队列方案稿见 [p2-durable-act-queue.md](./p2-durable-act-queue.md) §2–§7，
  工作流模式启动时重估
- P3 双模式：LLM 审批流（同内核，自定义节点目录与画布按模式隔离；
  前置约束 = 引擎无中途暂停，两路径决策点见 jdm-editor 路线图）

## 5. 品牌化清债（v1.0 后技术债，按需启动）

| 项 | 规模 | 说明 |
| --- | --- | --- |
| `grl-` CSS 前缀残留 | 旧仓遗留；seal-editor 仓已零残留 | 已在本仓完成 |
| 深度品牌化（i18n 文案、README、docs 站） | 小 | 随版本滚动 |
| CM phase-2b（旧仓） | 旧仓窗口 | 不进本仓 |

## 6. 旧仓定位（备忘）

- `republicroad/jdm-editor`（reui 线）：独立创新探索 + 人才梯队培养场；
  上游修复按需 cherry-pick（fetch upstream → cherry-pick <sha>，管道不受改名影响）
- `republicroad/editor`：fork 形态保留，创新实验线；已升级至 0.11.0/0.6.0
- seal-demo（宿主自建）：npm 消费验证应用

---

# 附：v1.0 分叉前历史工作流记录（WS1–WS6，已归档）

> 以下为 jdm-editor 时期的工作流记录，保留作历史追溯。
> 当前主线见上文 §1–§3。

## WS1 · 规则图 ReUI 优化（当前焦点）

目标：把 ReUI flow 块的节点卡设计语言落到决策图编辑器。参照物：playground 内的
flow-1/flow-3/flow-2 试点件与 [reui-flow-pilot.md](../archive/plans/reui-flow-pilot.md)。

| # | 切片 | 模式来源 | 状态 |
| --- | --- | --- | --- |
| R1 | 节点卡头部：IconTile（节点色着色）+ 类型 Badge（首次启用闲置的 `type` prop） | flow 块节点卡 | ✅ 0bb311ab |
| R2 | 节点悬浮工具栏：hover/选中显现 设置/复制/复制节点/删除（复用确认对话框） | flow-1 NodeToolbar | ✅ bb2b2753 |
| R3 | 连接线"+"：悬停选节点类型，中点插入并重连 source→新→target（nodeSchema 校验） | flow-1 connector + | ✅ 37deba8c |
| R4 | 分支路径标签：边上显示条件/命名路径（flow-2 named branch paths） | flow-2 | 待开发 |
| R5 | 停靠式检查器：选中带 renderSettings 的节点，画布右上停靠设置面板（useOnSelectionChange + Panel） | flow-2 | ✅ 976f0b6c |
| R6 | 自动布局：dagre 一键整理（flow-2 用 @dagrejs/dagre） | flow-2 | 待开发（依赖评估 dagre 引入 kernel 的体积预算） |
| R7 | 仿真状态条：节点卡底部 run strip（耗时/命中/错误码，对应 simulator trace） | flow-2 last-run strip | 待开发 |

门禁（每片通用）：kernel tsc + 447 测试 + build + size 预算；涉及画布交互的切片加
storybook 交互用例。

上游阻塞（已解除 2026-09-27）：`/r/base/` 404 → 上游迁 `/r/base-nova/` 且 flow-1/2/3 已
发布（pro 计划，REUI_LICENSE_KEY 可装）；playground components.json 已指向 base-nova。
**重装 runbook（待宿主执行，需本地导出 key）**：
`REUI_LICENSE_KEY=<key> npx shadcn@latest add @reui/flow-1 @reui/flow-2 @reui/flow-3 --overwrite --cwd apps/playground`
→ 覆盖/对照 `src/components/blocks/flow-*` 试点件 → 与 kernel WS1 实现做偏差报告。
另见 [`upstream/reui-data-grid-extensions-upstream.md`](./upstream/reui-data-grid-extensions-upstream.md)
（getRowClassName/getCellClassName 反哺包，随重装一并提交上游）。

## WS2 · zen-udf 场景节点（P1 → P2 → P3）

详见 [zen-udf-development-plan.md](../archive/plans/zen-udf-development-plan.md) 场景节点路线图节。

- **P1（进行中，4/6）**：
  - ✅ 已落地（zen-udf contrib）：`ab.bucket`（FNV-1a 分桶）、`geo.distance`/`geo.fence`
    （Haversine + 射线法围栏）、`validate` 四件（id_card/mobile/uscc/bank_card，合成向量
    测试）、**`template`**（mustache 子集栈式解析 + DoS 三上限，84b65e78）
  - ⬜ **velocity：转移到 saas 平台实现**（宿主裁决 2026-09-17）——对照本仓
    `contrib/rate-window.ts` 的 RateStore 接口细节在 saas/verdict 侧落地，
    **稳定后再开源**回流；本仓不实现（规划文档：[velocity-udf-plan.md](./velocity-udf-plan.md)）
  - P1 全部落地后发 `zen-udf@0.6.0`（本仓五域：ab/geo/validate/template/dt）
- P2：durable 任务（act 类异步副作用；journal 待执行队列投影）。
- P3：LLM 审批流双模式（同内核，节点目录与画布隔离；前置约束 = 引擎无中途暂停，
  两路径决策点已记录）。

## WS3 · 发版积压（✅ 已完成 2026-09-17，22ceb8b8）

已发布并验证：`zen-udf@0.5.0`（notify 域/ToolCallContext/defineToolFor/packChecks/
三形态调用/host-functions-guide）、`jdm-editor@0.11.0`（节点卡 ReUI 头 + R2/R3 +
#reui 本地化）、`jdm-appshell@0.11.0`（notify 目录 + 命名模式开关 + 三形态类型面）。
后续切片随小版本滚动发版。

## WS4 · editor 仓升级（跨仓）

editor reui 分支从 tag 配对/源码直通切到 npm 双包（≥0.11.0）。核对三类破坏面：
asChild → render、data-[state=*] → presence 选择器、delayDuration → delay；
新增：自定义节点面板的命名模式交互。依赖 WS3。

## WS5 · v1.0 硬分叉（N3）

前置 checklist（2026-09-17 清点）：
- [x] WS1 切片 R1–R5 完成（R4/R6/R7 带入分叉后）
- [x] WS2 P1 全部落地并发版（五域随 zen-udf 0.6.0 发布；velocity 转 saas，见 04dd1ba3）
- [x] WS3 + WS4 完成（三包 npm 就绪；editor 仓 8651cb7 已升级：tsc 零错、86/86 测试）
- [ ] verdict-weave 仓迁移 + 品牌化 + 断上游——唯一剩余项；此前 editor 引用 reui 分支不可迁移
  的约束已随 editor 切 npm 版本（8651cb7）自然解除
- [x] 品牌名：**seal-editor**（宿主提议 2026-09-17，待最终确认）——verdict 裁决 + seal 用印定案，
  语义自洽；产品族可延展（seal-editor 编辑器 / seal-engine 执行服务）；机制包 zen-udf 保持通用名不品牌化
- [x] 迁移方式（宿主裁决 2026-09-17）：**新建 republicroad/seal-editor 仓、只推 main**——
  现有仓其他分支仍有人使用，rename 会把全部分支与使用者一并卷入新品牌；执行序列：
  ① 新建空仓（非 fork）→ ② push main（全量 main 历史）→ ③ v1.0 tag 作为新仓首个 release →
  ④ CI secrets 重配（npm token / REUI_LICENSE_KEY）→ ⑤ npm 换名 @republicroad/seal-editor
  （旧包 deprecated 指引）→ ⑥ editor 仓依赖与文档链接更新。旧仓原状保留：继续服务其他
  分支使用者 + 两个月工作见证存档，可加一条 README 归档指引（保留分支不受影响）

分叉后即启动：P2 durable 设计展开、flow 块 base 重装（若上游已发布）。

## 部署形态（宿主裁决 2026-09-17）

verdict 上 ECS：**Docker Engine + compose**（Linux 服务器版免费，Docker Desktop 授权条款不涉及；
Alibaba Cloud 兼容成熟度与排障资料密度是决定因素）。服务拆分：model-execute / postgres / redis，
`restart: unless-stopped`；镜像由 CI buildx 构建、ECS 只拉取运行。数据文件（xdb/节假日表）
一律 **volume 挂载**进容器——更新数据不重建镜像。Podman 6.1.2 compose 兼容（官方客户端 + socket
路径）已评估可用，作为 rootless/K8s（ACK）阶段的备选，镜像层 OCI 通用无锁定。

## WS6 · 清债与跟踪

| 项 | 触发/窗口 |
| --- | --- |
| CM phase-2b（删 PARITY 块 + 旧高亮器，烧 ~6 处 !important，下调 style-debt 常量） | v1.0 发布后第一个清债窗口（池化默认态浸泡一周期） |
| N4：ReUI flow 块重装 | ⚠️ 认证试装已执行（67 文件落地成功）但发现**栈级错配**：上游 flow 块已迁 radix-ui + 新 shadcn 原语栈（field/item/kbd/button-group），与 seal Base UI 底座产生 ~150 处类型错配（全部集中于块文件，其余页面零影响）。完整快照：[flow-blocks-base-nova.patch](./upstream/flow-blocks-base-nova.patch)。✅ 已裁决（2026-09-27）：**维持试点件现状**，radix 岛完整工作树留分支 `playground/radix-island-wip`（8bcec00，build 绿 / tsc 69 错已文档化）；重装待上游块层 Base UI 化后零成本重试 |
| **N5：ip2region xdb 接入 → 转移到 verdict 实现**（宿主裁决 2026-09-17：实现需要持续更新 IP 库文件，不适合作为 zen-udf 的依赖——机制/数据分界同 D1/velocity 裁决）。实测链接：`raw.githubusercontent.com/lionsoul2014/ip2region/master/data/ip2region_v4.xdb` 与 `_v6.xdb`（上游 Action 自动更新；旧 `ip2region.xdb` 路径已 404）。verdict 侧实现要点：xdb 文件管道 + 全量缓存（~15MB 换微秒查询）+ 查询 API；海外可叠 geoip-lite。zen-udf 侧 ip-location 域保持现状或仅暴露注入式查询口 | verdict 侧窗口 |
| xyflow handle 样式（5 处 !important） | xyflow 升级窗口 |
| HK-09 Excel wizard | ✅ 2026-09-26 已完成（WS2-B1/B2/B3 自 jdm-editor reui 线移植）：v9 统一 + data-grid 13 文件 vendored + Excel 对话框改造 + 只读预览 |
| dt 核心 data-grid 换装 | ✅ 2026-09-26 已完成（f9a1b19e..0ebc46b3 四提交移植，[决策记录](./archive/plans/dt-datagrid-retrofit-plan.md)）：dt 表实例喂 vendored grid 渲染（全量 dataGridFeatures + getRowClassName/getCellClassName 扩展）、字段级 diff tint/精确滚动/表头吸顶、行拖拽走 grid 原生 DndRows；Phase 3 退役手搓 chrome（table-row/table-head-row 删除、dt.tsx DndContext 退役），index.js -4.9kB；cursor/commitData 编辑契约与 localStorage 列宽键不动

## 排序建议

```
✅ WS1(R2,R3,R5) → ✅ WS3 发版 → ✅ WS2 P1 五域(ab/geo/validate/template/dt)
→ ⬜ zen-udf 0.6.0 发版（五域全量）→ ⬜ WS4 editor 升级
→ ⬜ v1.0 checklist 清点 → N3 分叉
→ 分叉后: P2 durable 设计 → WS1(R4,R6,R7) → P3 双模式设计（N5 ip2region 与 velocity 同在 verdict 侧）
```

依据：发版越早，下游（editor/verdict）集成越早开始消化破坏面；R5（docked
inspector）是 WS1 里工作量最大的一片，放在发版后避免发版内容漂移；P2/P3 均
依赖 P1 稳定，保持远期。
