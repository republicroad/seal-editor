# ADR-026 · UDF 万能容器退役与专用节点族缩编（verdict-022 执行件）

- 状态：accepted（2026-12-12 · 与 verdict-022 同日立法，执行其附录 directive）
- 关联：verdict-022（母裁定：kind:"UDF" 拆除裁定、接入前窗口逻辑与组合节点逃生门立法——
  背景论证/证据普查/组合节点触发制全文见该 ADR，本文不重复）、verdict-008、verdict-009/010
  （名单建模面归属链）、ADR-025（色彩模式自持根）

## 裁定（本仓执行范围）

### 一、UDF 万能容器两层拆除

- **L1 入口死（appshell）**：`useCustomNodes` 删 `createLegacyUdfNode()` 硬编码追加——
  Components 面板卡/⌘K/搜索一并消失；删 `LEGACY_UDF_KIND` / `legacyUdfPlan()` /
  `createLegacyUdfNode()` 三公开导出（BREAKING）
- **L2 运行时退役（kernel）**：`resolveFunctionScope` 删 legacy 分支（`kind==="UDF"→
  mode:"legacy"`）与 `LEGACY_CUSTOM_FUNCTION_KIND` 常量；`FunctionScopeMode` 收口为
  `'scoped' | 'free'`（BREAKING——类型消费端编译期可见）
- **孤儿降级兜底**：退役的 'UDF' kind 与一切未命中 namespace 的 kind 走同一 free 降级
  （全函数可选 + `orphanKind` 标记 + 面板离线提示）——stray 图不断执行面

### 二、专用节点族缩编

- **roster 拆除**（verdict-022 追加裁定）：queryListNode（kind:"roster"）/ QueryListTab /
  dedicatedFunctionRegistry roster 接管条目 / roster-source.ts 全删——名单建模不设编辑器
  内置节点（verdict-009→010 名单 v2 资产化取代链实证 roster 节点从未承担职责）；名单逻辑
  由业务方按需实现（自建 pack / verdict.list 域容器）
- **current_date 退役**（用户裁断：http/crypto 已够调试；引擎侧 retired-operators 已按
  可重放原则退役该算子——appshell 删专用节点=对齐引擎现状）：current-date-node.tsx +
  registry 条目删；引擎算子 `'current_date'` 保留（存量图 `$call` 执行面不断，节点卡回落
  通用容器编辑）
- **http_request / crypto 保留**：verdict-022 保留物裁定维持（'http' 提议经评审否决——
  语义降级 + token 撞名风险；画布可读性由默认名中文化解决，2.9.1 已发）

### 三、业务状态归零声明（2026-12-12 审查）

appshell 全量审查（判定标准=依赖宿主后端契约/宿主数据的代码）：roster 三件套为**唯一
真业务状态**（/api/rosters 全仓唯一后端数据契约）；/api 三缺省（schema/graphs/simulate）
为可覆盖参考实现（领域无关）；http/crypto 专用节点零后端契约（引擎算子表单投影）。M6 后
appshell 业务状态归零——领域节点全部归宿主 customNodes 下发。

### 四、1.x 迁移尾巴清理（同窗 BREAKING）

删三处本仓自有 @deprecated：expression-store `swapRows` 兼容别名（moveRows 同语义）/
dt-store `DecisionTableMode` 类型（JdmUiMode 取代）/ custom-function-schema
`buildDefaultFunctionExpression` **撤回保留**（勘误：非零消费方——healExpressionsForScope
在用，M7 立案时误判「零消费方」；保留实现并修注）。

## 版本

双包 **3.0.0**：appshell 删公开导出（major）+ kernel FunctionScopeMode 类型收口与 legacy
退役（BREAKING）——check-pkg-consistency 主版本守卫要求双包同发。宿主迁移成本：verdict
零代码迁移（不引用被删导出）；其它宿主若引用被删符号，迁移指引见 CHANGELOG。

## 后果

**正面**：基建只服务原生节点 + scoped 容器两类形态（演进面收敛）；appshell 业务状态归零；
3.0 窗口立法首次兑现。**约束**：不可逆窗口=首次客户接入前；跨域编排只能经画布边（预期内）。
**后续条件**：组合节点立项按 verdict-022 五触发条件；引擎算子 'current_date' 删除按
verdict 引擎会话独立裁定。
