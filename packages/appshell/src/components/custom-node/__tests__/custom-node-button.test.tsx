// @vitest-environment jsdom
// DecisionGraph 内部走源码直通（workspace main → src），kernel 的 wasm 加载器
// 经 helpers/wasm 依赖被 mock 的 @gorules/zen-engine-wasm，无需再 mock。
import { DecisionGraph, GraphNode } from '@republicroad/seal-editor';
import { cleanup, render, screen, waitFor } from '@testing-library/react';
import React from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';

vi.mock('@gorules/zen-engine-wasm', () => {
  class VariableType {}
  const init = Object.assign(() => Promise.resolve(), { isReady: () => false });
  return { default: init, isReady: init.isReady, VariableType };
});

// kernel 经 workspace 链接解析到 dist 产物，monaco 是 kernel 的 peerDep、
// appshell 测试环境未安装——桩掉即可（本测试不触达 monaco 代码路径）。
vi.mock('monaco-editor', () => ({}));

afterEach(cleanup);

// verdict-022 批 5：legacyUdf 夹具退役——内联最小 spec 继续验证
// customNodes 画布按钮机制（宿主 spec 的 renderNode actions 渲染）
const testSpec = {
  kind: 'test_kind',
  type: 'customNode',
  displayName: 'Test Node',
  group: 'test',
  renderNode: ({ id, data, selected, specification }: any) => (
    <GraphNode
      id={id}
      specification={specification}
      name={data.name}
      isSelected={selected}
      actions={[
        <Button key='edit' type='text'>
          Edit Expression
        </Button>,
      ]}
    />
  ),
};

const Button = (props: any) => <button {...props} />;

const graph = {
  nodes: [
    {
      id: 'u1',
      type: 'customNode',
      kind: 'test_kind',
      name: '测试节点',
      position: { x: 0, y: 0 },
      content: { kind: 'test_kind', config: {} },
    },
  ],
  edges: [],
};

describe('custom node canvas button (host spec)', () => {
  it('renders the edit-expression action in the node footer', async () => {
    const { container } = render(
      <DecisionGraph value={graph as never} customNodes={[testSpec as never]} onChange={vi.fn()} />,
    );

    await waitFor(() => expect(container.querySelector('.react-flow__node')).toBeInTheDocument());

    await waitFor(() => expect(screen.getByText('Edit Expression')).toBeInTheDocument());
  });
});
