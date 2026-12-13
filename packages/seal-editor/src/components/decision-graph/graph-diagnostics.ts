import { NodeKind } from './nodes/specifications/specification-types';

export type ValidationSeverity = 'error' | 'warning' | 'info';

/**
 * 校验条目（P0-2 diagnostics 面）：nodeId 有值 = 面板行可点击跳转对应节点。
 * 内置校验器产出的条目带 code（面板按 code 走 i18n 文案）；宿主自定义条目
 * 直接给 message（面板原样展示）。
 */
export type ValidationEntry = {
  nodeId?: string;
  severity: ValidationSeverity;
  message: string;
  /** 校验器自定义码（MISSING_INPUT / EMPTY_EXPRESSION / EMPTY_RULES…） */
  code?: string;
};

/** 带输入端口的内建节点类——零输入连线即悬空（customNode 自定义端口拓扑，豁免） */
const REQUIRES_INPUT: readonly string[] = [
  NodeKind.DecisionTable,
  NodeKind.Function,
  NodeKind.Expression,
  NodeKind.Switch,
  NodeKind.Output,
];

/**
 * 内置缺省校验器（P0-2）：悬空输入连线（error）/ 表达式节点空表达式（error）/
 * 决策表零规则（warning）。纯函数，无 i18n——面板按 code 本地化。
 * 表达式语法错不在内置面（内核无 zen 解析器）——宿主经 diagnostics prop 追加。
 */
export const computeBuiltinDiagnostics = (graph: {
  nodes?: Array<{ id: string; type?: string; name?: string; content?: unknown }>;
  edges?: Array<{ targetId?: string }>;
}): ValidationEntry[] => {
  const entries: ValidationEntry[] = [];
  const nodes = graph?.nodes ?? [];
  const edges = graph?.edges ?? [];
  const connectedTargets = new Set(edges.map((e) => e.targetId).filter(Boolean));

  for (const node of nodes) {
    if (REQUIRES_INPUT.includes(node.type ?? '') && !connectedTargets.has(node.id)) {
      entries.push({
        nodeId: node.id,
        severity: 'error',
        code: 'MISSING_INPUT',
        message: 'Node has no input connection',
      });
    }
  }

  for (const node of nodes) {
    if (node.type === NodeKind.Expression) {
      // 真实内容形状：expressions 多行数组（Key/Expression 表格），行内表达式
      // 字段=value（jdm ExpressionRow）——无行或全空行 = 空；legacy 单字符串
      // content.expression 兼容识别
      const content = node.content as
        { expression?: string; expressions?: Array<{ value?: unknown; expression?: unknown }> } | undefined;
      const isEmpty =
        typeof content?.expression === 'string'
          ? content.expression.trim().length === 0
          : Array.isArray(content?.expressions)
            ? content.expressions.length === 0 ||
              content.expressions.every((row) => {
                const text = String(row?.value ?? row?.expression ?? '');
                return !text.trim();
              })
            : true;
      if (isEmpty) {
        entries.push({
          nodeId: node.id,
          severity: 'error',
          code: 'EMPTY_EXPRESSION',
          message: 'Expression is empty',
        });
      }
    }
    if (node.type === NodeKind.DecisionTable) {
      const rules = (node.content as { rules?: unknown[] } | undefined)?.rules;
      if (!rules || rules.length === 0) {
        entries.push({
          nodeId: node.id,
          severity: 'warning',
          code: 'EMPTY_RULES',
          message: 'Decision table has no rules',
        });
      }
    }
  }

  // 批 8：节点重名（zen $ 引用锚唯一性）——图级 error，挂首个撞名节点供面板跳转
  for (const dup of detectDuplicateNames(graph)) {
    entries.push({
      nodeId: dup.nodeIds[0],
      severity: 'error',
      code: 'DUPLICATE_NAMES',
      message: `Duplicate node names: ${dup.name} x${dup.count}`,
    });
  }

  return entries;
};

/** 重名清单条目（zen $ 引用锚语义：节点名是程序化引用锚，重名属未定义行为——静默错误比报错更危险） */
export interface DuplicateNameEntry {
  name: string;
  count: number;
  nodeIds: string[];
}

/**
 * 图内节点名唯一性检测（批 8 · zen-engine $ 引用语义·宿主保存闸工具）：
 * 全图全节点类型（$ 引用不区分类型）、trim 后精确匹配（大小写敏感跟随引擎原语义）、
 * 空名/纯空白跳过（未命名节点本就不可被 $ 引用）、节点 id 不参与（内核内部锚与
 * 作者引用锚两层分离）。纯函数——内置诊断（C）与宿主保存闸（D）共用。
 */
export const detectDuplicateNames = (graph: { nodes?: Array<{ id: string; name?: string }> }): DuplicateNameEntry[] => {
  const byName = new Map<string, string[]>();
  for (const node of graph?.nodes ?? []) {
    const name = typeof node.name === 'string' ? node.name.trim() : '';
    if (!name) {
      continue;
    }
    const ids = byName.get(name);
    if (ids) {
      ids.push(node.id);
    } else {
      byName.set(name, [node.id]);
    }
  }
  return [...byName.entries()]
    .filter(([, ids]) => ids.length > 1)
    .map(([name, ids]) => ({ name, count: ids.length, nodeIds: ids }));
};

/**
 * 缺省实例名唯一化（verdict 生产实测裁定·3.4.0 palette 路径语义推广到复制/粘贴/⌘D）：
 * 与 taken 集合（图中现有实例名+本批已处理名）撞车时回填最小未占用序号——
 * 输出节点 / 输出节点 2 / 输出节点 3…（序号空洞回填）。名字是纯展示标签外的
 * 程序化引用锚（zen $ 语义），批量场景逐节点处理并增量回写 taken。
 */
export const uniquifyNodeName = (name: string | undefined, taken: Set<string>): string | undefined => {
  if (!name) {
    return name;
  }
  const base = name.trim();
  if (!base || !taken.has(base)) {
    return name;
  }
  let seq = 2;
  while (taken.has(`${base} ${seq}`)) {
    seq += 1;
  }
  const next = `${base} ${seq}`;
  taken.add(next);
  return next;
};
