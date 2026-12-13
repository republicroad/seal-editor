// @vitest-environment jsdom
import { act, render } from '@testing-library/react';
import type { ReactFlowInstance, XYPosition } from '@xyflow/react';
import React, { useContext, useRef } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { I18nProvider } from '../../../../theming/i18n';
import { DecisionGraphProvider, DecisionGraphStoreContext } from '../../context/dg-store.context';
import { useNodeAdd } from '../use-node-add';

/**
 * 落图缺省实例名（verdict 实测裁定）：zh 化 + 同名回填最小未占用序号。
 * P0 修正（3.6.2）：名册源=decisionGraph 模型层——真实 ReactFlow 节点的 name
 * 不在顶层（在 data.name），旧 mock 用顶层 name 导致测试绿生产红的失真——
 * 本测试 instance mock 按真实形状（不含顶层 name）构造，名册断言全走 store。
 */

type AddFn = (type: string) => Promise<{ name?: string } | undefined>;

type ContextValue = React.ContextType<typeof DecisionGraphStoreContext>;

let ctx: ContextValue | null = null;

const Probe: React.FC = () => {
  ctx = useContext(DecisionGraphStoreContext);
  return null;
};

const makeInstance = () =>
  ({
    // 真实 RF 形状：name 不在顶层（verdict 生产实测根因）——名册不得依赖本返回
    getNodes: () => [],
    screenToFlowPosition: (p: XYPosition) => p,
  }) as unknown as ReactFlowInstance;

const Harness: React.FC<{ locale?: string; addNodes: ReturnType<typeof vi.fn>; capture: (add: AddFn) => void }> = ({
  addNodes,
  capture,
}) => {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const instanceRef = useRef<ReactFlowInstance | null>(makeInstance());
  const inner = useContext(DecisionGraphStoreContext);
  if (!inner) {
    throw new Error('missing provider');
  }
  const addNode = useNodeAdd({
    reactFlowWrapper: wrapperRef,
    reactFlowInstance: instanceRef,
    customNodes: [],
    components: [],
    addNodes: addNodes as never,
  });
  const captured = useRef(false);
  if (!captured.current) {
    captured.current = true;
    capture((type: string) => addNode(type, { x: 0, y: 0 }));
  }
  return <div ref={wrapperRef} />;
};

const setup = (existingNames: string[], locale?: string) => {
  const addNodes = vi.fn((nodes: Array<{ id?: string; name?: string; type?: string }>) => {
    // 模拟真 addNodes 入库语义：名册实时（act 内同步 store）
    act(() => {
      const cur = ctx?.stateStore.getState().decisionGraph ?? { nodes: [] };
      ctx?.stateStore.setState({
        decisionGraph: {
          ...cur,
          nodes: [
            ...(cur.nodes ?? []),
            ...nodes.map((n, i) => ({ id: n.id ?? `rf-${i}`, name: n.name, type: n.type ?? 'outputNode' })),
          ],
        },
      } as never);
    });
  });
  let add: AddFn | undefined;
  render(
    <DecisionGraphProvider>
      <Probe />
      {locale ? (
        <I18nProvider locale={locale}>
          <Harness addNodes={addNodes} capture={(fn) => (add = fn)} />
        </I18nProvider>
      ) : (
        <Harness addNodes={addNodes} capture={(fn) => (add = fn)} />
      )}
    </DecisionGraphProvider>,
  );
  if (!ctx) {
    throw new Error('provider not captured');
  }
  if (existingNames.length > 0) {
    act(() => {
      ctx?.stateStore.setState({
        decisionGraph: {
          nodes: existingNames.map((name, i) => ({ id: `seed-${i}`, name, type: 'outputNode' })),
        },
      } as never);
    });
  }
  if (!add) {
    throw new Error('add not captured');
  }
  return {
    drop: async (type: string) => {
      if (!add) {
        throw new Error('add not captured');
      }
      const node = await add(type);
      return node?.name;
    },
  };
};

describe('落图缺省实例名（zh 化 + 去重序号·名册源=decisionGraph）', () => {
  beforeEach(() => {
    vi.stubGlobal('crypto', { randomUUID: () => `id-${Math.random().toString(16).slice(2)}` });
  });

  it('locale=zh-CN：空画布落输出节点 → 输出节点', async () => {
    const { drop } = setup([], 'zh-CN');
    expect(await drop('outputNode')).toBe('输出节点');
  });

  it('连续落三个输出节点 → 输出节点 / 输出节点 2 / 输出节点 3（名册实时）', async () => {
    const { drop } = setup([], 'zh-CN');
    expect(await drop('outputNode')).toBe('输出节点');
    expect(await drop('outputNode')).toBe('输出节点 2');
    expect(await drop('outputNode')).toBe('输出节点 3');
  });

  it('序号回填空洞：已有 输出节点 与 输出节点 3 → 新落图补 输出节点 2', async () => {
    const { drop } = setup(['输出节点', '输出节点 3'], 'zh-CN');
    expect(await drop('outputNode')).toBe('输出节点 2');
  });

  it('作者重命名的名字参与撞车检测（防重名），缺省序列可回填其释放的序号', async () => {
    const { drop } = setup(['输出节点', '我的节点', '输出节点 3'], 'zh-CN');
    expect(await drop('outputNode')).toBe('输出节点 2');
  });

  it('输入节点 → 输入节点（每图仅一通常无序号）', async () => {
    const { drop } = setup([], 'zh-CN');
    expect(await drop('inputNode')).toBe('输入节点');
  });

  it('决策表 / 表达式 / 函数 / 条件分支 同规则', async () => {
    const { drop } = setup([], 'zh-CN');
    expect(await drop('decisionTableNode')).toBe('决策表');
    expect(await drop('expressionNode')).toBe('表达式');
    expect(await drop('functionNode')).toBe('函数');
    expect(await drop('switchNode')).toBe('条件分支');
  });

  it('locale=en：Request / Response 词典名 + 去重序号同效（Request 2）', async () => {
    const { drop } = setup([], undefined);
    expect(await drop('inputNode')).toBe('Request');
    expect(await drop('outputNode')).toBe('Response');
    expect(await drop('outputNode')).toBe('Response 2');
  });
});
