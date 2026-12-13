import { describe, expect, it } from 'vitest';

import { computeBuiltinDiagnostics, detectDuplicateNames, uniquifyNodeName } from '../graph-diagnostics';

const node = (id: string, type: string, content?: unknown, name?: string) => ({ id, type, content, name });
const edge = (targetId: string) => ({ targetId });

describe('computeBuiltinDiagnostics（P0-2 内置缺省校验器）', () => {
  it('悬空输入：内建处理节点零输入连线 → MISSING_INPUT error（inputNode 豁免，outputNode 同查）', () => {
    const entries = computeBuiltinDiagnostics({
      nodes: [node('in', 'inputNode'), node('dt', 'decisionTableNode'), node('out', 'outputNode')],
      edges: [],
    });
    expect(entries.filter((e) => e.code === 'MISSING_INPUT').map((e) => e.nodeId)).toEqual(['dt', 'out']);
    const dt = entries.find((e) => e.nodeId === 'dt');
    expect(dt?.severity).toBe('error');
    expect(entries.find((e) => e.nodeId === 'in')).toBeUndefined();
  });

  it('有输入连线不报；customNode 自定义端口拓扑豁免', () => {
    const entries = computeBuiltinDiagnostics({
      nodes: [node('in', 'inputNode'), node('dt', 'decisionTableNode'), node('cx', 'customNode')],
      edges: [edge('dt'), edge('cx')],
    });
    expect(entries.find((e) => e.code === 'MISSING_INPUT')).toBeUndefined();
  });

  it('表达式节点：无行/全空行 → EMPTY_EXPRESSION error；有内容行不报', () => {
    const entries = computeBuiltinDiagnostics({
      nodes: [
        node('e0', 'expressionNode', { expressions: [] }),
        node('e1', 'expressionNode', { expressions: [{ key: 'a', expression: '   ' }] }),
        node('e2', 'expressionNode', { expressions: [{ key: 'a', expression: '1 + 1' }] }),
      ],
      edges: [edge('e0'), edge('e1'), edge('e2')],
    });
    expect(entries.filter((e) => e.code === 'EMPTY_EXPRESSION').map((e) => e.nodeId)).toEqual(['e0', 'e1']);
    for (const hit of entries.filter((e) => e.code === 'EMPTY_EXPRESSION')) {
      expect(hit.severity).toBe('error');
    }
    expect(entries.find((e) => e.nodeId === 'e2')).toBeUndefined();
  });

  it('表达式节点：legacy 单字符串 content.expression 兼容识别', () => {
    const entries = computeBuiltinDiagnostics({
      nodes: [node('e1', 'expressionNode', { expression: 'a > 1' })],
      edges: [edge('e1')],
    });
    expect(entries.find((e) => e.nodeId === 'e1')).toBeUndefined();
  });

  it('决策表零规则 → EMPTY_RULES warning（草稿常态降半级）', () => {
    const entries = computeBuiltinDiagnostics({
      nodes: [node('t1', 'decisionTableNode', { rules: [] }), node('t2', 'decisionTableNode', { rules: [{}] })],
      edges: [edge('t1'), edge('t2')],
    });
    const empty = entries.find((e) => e.nodeId === 't1');
    expect(empty?.code).toBe('EMPTY_RULES');
    expect(empty?.severity).toBe('warning');
    expect(entries.find((e) => e.nodeId === 't2')).toBeUndefined();
  });

  it('空图零条目', () => {
    expect(computeBuiltinDiagnostics({ nodes: [], edges: [] })).toEqual([]);
  });

  it('无重名图零 DUPLICATE_NAMES 条目（3.4.0 落图去重语义回归锚）', () => {
    const entries = computeBuiltinDiagnostics({
      nodes: [node('a', 'outputNode', undefined, '输出节点'), node('b', 'outputNode', undefined, '输出节点 2')],
      edges: [],
    });
    expect(entries.filter((e) => e.code === 'DUPLICATE_NAMES')).toHaveLength(0);
  });
});

describe('detectDuplicateNames（批 8 · zen $ 引用锚唯一性）', () => {
  it('跨类型重名检出：名字是程序化引用锚，$ 引用不区分类型', () => {
    const dups = detectDuplicateNames({
      nodes: [
        { id: 'a', name: '输出节点' },
        { id: 'b', name: '输出节点' },
        { id: 'c', name: '决策表' },
      ],
    });
    expect(dups).toEqual([{ name: '输出节点', count: 2, nodeIds: ['a', 'b'] }]);
  });

  it('多组重名各自成条', () => {
    const dups = detectDuplicateNames({
      nodes: [
        { id: 'a', name: 'x' },
        { id: 'b', name: 'x' },
        { id: 'c', name: 'y' },
        { id: 'd', name: 'y' },
        { id: 'e', name: 'z' },
      ],
    });
    expect(dups.map((d) => d.name).sort()).toEqual(['x', 'y']);
  });

  it('trim 后精确匹配：首尾空白不影响判定', () => {
    const dups = detectDuplicateNames({
      nodes: [
        { id: 'a', name: ' 订单' },
        { id: 'b', name: '订单 ' },
      ],
    });
    expect(dups).toEqual([{ name: '订单', count: 2, nodeIds: ['a', 'b'] }]);
  });

  it('大小写敏感跟随引擎原语义（A ≠ a）', () => {
    expect(
      detectDuplicateNames({
        nodes: [
          { id: 'a', name: 'Total' },
          { id: 'b', name: 'total' },
        ],
      }),
    ).toEqual([]);
  });

  it('空名/纯空白跳过（未命名节点不可被 $ 引用）；undefined name 安全', () => {
    expect(
      detectDuplicateNames({
        nodes: [{ id: 'a', name: '   ' }, { id: 'b', name: '' }, { id: 'c' }],
      }),
    ).toEqual([]);
  });

  it('computeBuiltinDiagnostics 集成：重名图产 DUPLICATE_NAMES error 挂首个撞名节点', () => {
    const entries = computeBuiltinDiagnostics({
      nodes: [node('a', 'outputNode', undefined, '输出节点'), node('b', 'inputNode', undefined, '输出节点')],
      edges: [],
    });
    const dup = entries.find((e) => e.code === 'DUPLICATE_NAMES');
    expect(dup?.severity).toBe('error');
    expect(dup?.nodeId).toBe('a');
    expect(dup?.message).toContain('输出节点');
  });
});

describe('uniquifyNodeName（批 8 · 复制/粘贴/⌘D 缺省名唯一化）', () => {
  it('撞车回填最小未占用序号并增量回写 taken（批量连续复制递增）', () => {
    const taken = new Set(['输出节点']);
    expect(uniquifyNodeName('输出节点', taken)).toBe('输出节点 2');
    expect(uniquifyNodeName('输出节点', taken)).toBe('输出节点 3');
  });

  it('序号空洞回填', () => {
    const taken = new Set(['输出节点', '输出节点 3']);
    expect(uniquifyNodeName('输出节点', taken)).toBe('输出节点 2');
  });

  it('不撞车/空名/undefined 原样返回', () => {
    const taken = new Set(['x']);
    expect(uniquifyNodeName('y', taken)).toBe('y');
    expect(uniquifyNodeName('', taken)).toBe('');
    expect(uniquifyNodeName(undefined, taken)).toBeUndefined();
  });
});
