// @vitest-environment jsdom
import { render } from '@testing-library/react';
import type { ReactFlowInstance, XYPosition } from '@xyflow/react';
import React, { useContext, useRef } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { I18nProvider } from '../../../../theming/i18n';
import { DecisionGraphProvider, DecisionGraphStoreContext } from '../../context/dg-store.context';
import { useNodeAdd } from '../use-node-add';

/**
 * 落图缺省实例名（verdict 实测裁定）：zh 化（与中文徽标同词根）+ 同名回填最小未占用
 * 序号。序号是一次性落图行为——作者重命名与删除不做联动维护；存量图零影响。
 */

type AddFn = (type: string) => Promise<{ name?: string } | undefined>;

const makeInstance = (getNames: () => string[]) =>
  ({
    getNodes: () => getNames().map((name) => ({ id: `rf-${name}`, name, type: 'outputNode' })),
    screenToFlowPosition: (p: XYPosition) => p,
  }) as unknown as ReactFlowInstance;

const Harness: React.FC<{
  getNames: () => string[];
  locale?: string;
  addNodes: ReturnType<typeof vi.fn>;
  capture: (add: AddFn) => void;
}> = ({ getNames, addNodes, capture }) => {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const instanceRef = useRef<ReactFlowInstance | null>(makeInstance(getNames));
  const ctx = useContext(DecisionGraphStoreContext);
  if (!ctx) {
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
  const names = [...existingNames];
  const addNodes = vi.fn((nodes: Array<{ name?: string }>) => {
    nodes.forEach((n) => {
      if (n.name) {
        names.push(n.name);
      }
    });
  });
  let add: AddFn | undefined;
  render(
    locale ? (
      <I18nProvider locale={locale}>
        <DecisionGraphProvider>
          <Harness getNames={() => names} locale={locale} addNodes={addNodes} capture={(fn) => (add = fn)} />
        </DecisionGraphProvider>
      </I18nProvider>
    ) : (
      <DecisionGraphProvider>
        <Harness getNames={() => names} addNodes={addNodes} capture={(fn) => (add = fn)} />
      </DecisionGraphProvider>
    ),
  );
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

describe('落图缺省实例名（zh 化 + 去重序号）', () => {
  beforeEach(() => {
    vi.stubGlobal('crypto', { randomUUID: () => `id-${Math.random().toString(16).slice(2)}` });
  });

  it('locale=zh-CN：空画布落输出节点 → 输出节点', async () => {
    const { drop } = setup([], 'zh-CN');
    expect(await drop('outputNode')).toBe('输出节点');
  });

  it('连续落三个输出节点 → 输出节点 / 输出节点 2 / 输出节点 3', async () => {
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
    // 作者把「输出节点 2」改名为「我的节点」→ 缺省序列 2 号位空出可回填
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
