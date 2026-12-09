// @vitest-environment jsdom
import { cleanup, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import React, { useState } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { FunctionScope, InstanceSchedule } from '../../../../helpers/custom-function-schema';
import type { FunctionInstance, InstanceDriftSummary } from '../instance-editor';
import { InstanceEditor } from '../instance-editor';

// Base UI Select 依赖 jsdom 未实现的 PointerEvent API（primitives.test.tsx 同款）
beforeEach(() => {
  window.HTMLElement.prototype.hasPointerCapture = () => false;
  window.HTMLElement.prototype.releasePointerCapture = () => {};
  window.HTMLElement.prototype.scrollIntoView = () => {};
});

const SCOPE: FunctionScope = {
  mode: 'scoped' as const,
  functions: [
    {
      name: 'fraud_score',
      description: 'Score a transaction for fraud risk.',
      parameters: {
        type: 'object',
        properties: {
          amount: { type: 'number' },
          tier: { type: 'string' },
          vip: { type: 'boolean' },
        },
        required: ['amount'],
      },
    },
    { name: 'log_echo', parameters: { type: 'object', properties: {} } },
  ],
};

const INSTANCES: FunctionInstance[] = [
  { id: 'i1', key: 'score', call: { $call: 'fraud_score', kwargs: { amount: 100, tier: 'GOLD' } } },
  { id: 'i2', key: 'echo', call: { $call: 'log_echo', kwargs: {} } },
];

/** 受控回写 harness */
const Harness: React.FC<{
  initialValue: FunctionInstance[];
  scope?: FunctionScope;
  fieldPaths?: string[];
  driftByInstance?: Record<string, InstanceDriftSummary>;
  duplicateKeys?: string[];
  onChange?: (next: FunctionInstance[]) => void;
  outputsByKey?: Record<string, unknown>;
  schedule?: InstanceSchedule;
}> = ({
  initialValue,
  scope = SCOPE,
  fieldPaths,
  driftByInstance,
  duplicateKeys,
  outputsByKey,
  schedule,
  onChange,
}) => {
  const [instances, setInstances] = useState(initialValue);
  return (
    <InstanceEditor
      instances={instances}
      functionScope={scope}
      fieldPaths={fieldPaths}
      driftByInstance={driftByInstance}
      duplicateKeys={duplicateKeys}
      outputsByKey={outputsByKey}
      schedule={schedule}
      onChange={(next) => {
        onChange?.(next);
        setInstances(next);
      }}
    />
  );
};

/** 等选项挂载再点（Base UI 菜单异步挂载；取最后匹配 = 最新打开的菜单） */
const pickOption = async (user: ReturnType<typeof userEvent.setup>, label: string) => {
  const option = await waitFor(() => {
    const found = [...document.querySelectorAll('[role="option"]')].filter((o) => o.textContent === label);
    if (found.length === 0) throw new Error(`option not mounted: ${label}`);
    return found.at(-1)!;
  });
  await user.click(option);
};

describe('InstanceEditor（主从编辑器深化）', () => {
  it('verdict 提案方案 A：parameterOptions 命中参数渲染选项下拉，未命中保持自由文本', () => {
    render(
      <InstanceEditor
        instances={INSTANCES}
        functionScope={SCOPE}
        nodeId='n1'
        parameterOptions={{ 'n1/tier': ['roster_gold', 'roster_silver'] }}
        onChange={vi.fn()}
      />,
    );

    // 命中（节点级键 n1/tier）：tier 行渲染选项触发钮
    const rows = screen.getAllByTestId('param-row-tier');
    expect(rows).toHaveLength(1);
    expect(within(rows[0]).getByTestId('param-options-trigger')).toBeInTheDocument();

    // 未命中（amount）：保持自由文本输入（TypedInput 值框），无触发钮
    const amountRows = screen.getAllByTestId('param-row-amount');
    expect(within(amountRows[0]).queryByTestId('param-options-trigger')).toBeNull();
  });

  it('左栏渲染实例列表（函数名 + 输出键），选中项进右栏', async () => {
    const user = userEvent.setup();
    render(<InstanceEditor instances={INSTANCES} functionScope={SCOPE} onChange={vi.fn()} />);

    const items = screen.getAllByTestId('instance-list-item');
    expect(items).toHaveLength(2);
    expect(items[0].textContent).toContain('fraud_score');
    expect(items[0].textContent).toContain('score');

    // 默认选中首个实例；右栏键输入回显
    expect((screen.getByTestId('instance-key-input') as HTMLInputElement).value).toBe('score');

    await user.click(items[1]);
    expect((screen.getByTestId('instance-key-input') as HTMLInputElement).value).toBe('echo');
  });

  it('输出键右栏可编辑并回传', async () => {
    const onChange = vi.fn();
    const user = userEvent.setup();
    render(<Harness initialValue={INSTANCES} onChange={onChange} />);

    const keyInput = screen.getByTestId('instance-key-input') as HTMLInputElement;
    await user.type(keyInput, '2');

    const last = onChange.mock.calls.at(-1)?.[0] as FunctionInstance[];
    expect(last[0].key).toBe('score2');
    expect(last[0].call.$call).toBe('fraud_score');
  });

  it('添加实例回传追加项并预选；删除经悬停按钮', async () => {
    const onChange = vi.fn();
    const user = userEvent.setup();
    render(<Harness initialValue={INSTANCES} onChange={onChange} />);

    await user.click(screen.getAllByText(/Add instance/)[0]);
    let last = onChange.mock.calls.at(-1)?.[0] as FunctionInstance[];
    expect(last).toHaveLength(3);
    expect(last[2].key).toBe('output_3');
    expect(last[2].call.$call).toBe('fraud_score');

    const removeButtons = screen.getAllByTestId('instance-remove');
    await user.click(removeButtons[2]);
    last = onChange.mock.calls.at(-1)?.[0] as FunctionInstance[];
    expect(last).toHaveLength(2);
  });

  it('参数行：必填星 + 类型标 + 字面量存信封（全量形态化）', async () => {
    const onChange = vi.fn();
    const user = userEvent.setup();
    render(<Harness initialValue={INSTANCES} onChange={onChange} />);

    // amount（number，必填）参数行存在 InputNumber
    const numberInput = document.querySelector('input[type="number"]') as HTMLInputElement;
    expect(numberInput).toBeTruthy();
    expect((numberInput as HTMLInputElement).value).toBe('100');
    await user.type(numberInput, '5');

    const last = onChange.mock.calls.at(-1)?.[0] as FunctionInstance[];
    // 已编辑参数写信封（全量形态化）
    expect(last[0].call.kwargs.amount).toEqual({ mode: 'literal', value: 1005 });
    // 未触碰参数原样保留（加法语义：legacy 裸值不被改写）
    expect(last[0].call.kwargs.tier).toBe('GOLD');
    // 必填星标在 amount 行
    expect(screen.getByTitle('required')).toBeTruthy();
  });

  it('表达式模式写 TypedValue 信封（模式不丢）', async () => {
    const onChange = vi.fn();
    const user = userEvent.setup();
    render(<Harness initialValue={INSTANCES} onChange={onChange} />);

    // tier 行的字面量输入 → 切表达式（参数行即 .grid 容器）
    const tierInput = screen.getByDisplayValue('GOLD') as HTMLInputElement;
    const tierRow = tierInput.closest('.grid') as HTMLElement;
    const modeTrigger = tierRow.querySelector('[data-slot="select-trigger"]') as HTMLElement;
    await user.click(modeTrigger);
    await pickOption(user, 'Expression');

    let last = onChange.mock.calls.at(-1)?.[0] as FunctionInstance[];
    expect(last[0].call.kwargs.tier).toEqual({ mode: 'expression', value: '' });

    // CM6 jsdom 下 DOM 事件不可靠——直派 EditorView transaction
    const sealCe = document.querySelector('.seal-ce') as any;
    const view = sealCe?.codeMirror;
    view?.dispatch({ changes: { from: 0, to: view.state.doc.length, insert: '$.tier' } });
    last = onChange.mock.calls.at(-1)?.[0] as FunctionInstance[];
    expect(last[0].call.kwargs.tier).toEqual({ mode: 'expression', value: '$.tier' });
  });

  it('fieldPaths 透传：表达式模式获字段选择器（模式下拉恒二项）', async () => {
    const user = userEvent.setup();
    render(<Harness initialValue={INSTANCES} fieldPaths={['customer.tier']} />);

    const tierInput = screen.getByDisplayValue('GOLD') as HTMLInputElement;
    const tierRow = tierInput.closest('.grid') as HTMLElement;
    // 字面量行无选择器（reference 折叠进表达式呈现——先切表达式）
    expect(tierRow.querySelector('[data-testid="typed-input-field-picker"]')).toBeNull();
    const modeTrigger = tierRow.querySelector('[data-slot="select-trigger"]') as HTMLElement;
    await user.click(modeTrigger);
    const item = await waitFor(() => {
      const found = [...document.querySelectorAll('[role="option"]')].find((o) => o.textContent === 'Expression');
      if (!found) throw new Error('option not mounted: Expression');
      return found;
    });
    await user.click(item);
    await waitFor(() => {
      if (!tierRow.querySelector('[data-testid="typed-input-field-picker"]')) {
        throw new Error('field picker not mounted after switch');
      }
    });
    // 模式下拉恒二项
    await user.click(tierRow.querySelector('[data-slot="select-trigger"]') as HTMLElement);
    await waitFor(() => {
      const labels = [...document.querySelectorAll('[role="option"]')].map((o) => o.textContent);
      if (!(labels.includes('Value') && labels.includes('Expression'))) {
        throw new Error(`mode options not mounted: ${JSON.stringify(labels)}`);
      }
    });
  });

  it('漂移/重复点标 + 右栏重复警告', () => {
    render(
      <Harness
        initialValue={INSTANCES}
        driftByInstance={{ i1: { missing: 1, unrecognized: 0 } }}
        duplicateKeys={['score']}
      />,
    );

    expect(screen.queryAllByTestId('instance-drift-dot')).toHaveLength(0);
    expect(screen.getAllByTestId('instance-dup-dot')).toHaveLength(1);
    expect(screen.getByTestId('instance-key-dup').textContent).toContain('Duplicate output key');
    expect(screen.getByTestId('instance-drift-hint').textContent).toContain('missing 1');
  });

  it('未登记 $call：右栏仍渲染函数下拉与键输入，并给出缺失提示', async () => {
    const user = userEvent.setup();
    render(<Harness initialValue={[{ id: 'ix', key: 'k1', call: { $call: 'ghost_fn', kwargs: {} } }]} />);

    // 键输入可用（此前 selectedFn 缺失整栏塌成空态）
    expect(screen.getByTestId('instance-key-input')).toBeTruthy();
    // 缺失提示（作用域非空 → unknownFunction）
    expect(screen.getByTestId('instance-fn-missing').textContent).toContain('Function not in scope');
    // 原名以合成选项回显：展开函数下拉可见 ghost_fn
    const fnTrigger = (screen.getByText('Function').closest('.grid') as HTMLElement).querySelector(
      '[data-slot="select-trigger"]',
    ) as HTMLElement;
    await user.click(fnTrigger);
    const options = [...document.querySelectorAll('[role="option"]')].map((o) => o.textContent);
    expect(options.some((o: string) => o.includes('ghost_fn'))).toBe(true);
    expect(options.some((o: string) => o.includes('fraud_score'))).toBe(true);
  });

  it('空作用域：新增实例右栏仍渲染并提示宿主补函数目录', async () => {
    const user = userEvent.setup();
    const emptyScope = { mode: 'scoped' as const, functions: [] };
    render(<Harness initialValue={[]} scope={emptyScope} />);

    await user.click(screen.getAllByText(/Add instance/)[0]);
    expect(screen.getByTestId('instance-key-input')).toBeTruthy();
    expect(screen.getByTestId('instance-fn-missing').textContent).toContain('No functions in scope');
  });

  it('运行时仿真：列表 chip + 右栏返回值区，error 形态红显', () => {
    render(
      <Harness
        initialValue={INSTANCES}
        outputsByKey={{ score: { risk: 0.87 }, echo: { error: { code: 'INVALID_PARAM' } } }}
      />,
    );

    // 列表行尾 chip：截断预览 + error 前缀
    const chips = screen.getAllByTestId('instance-result-chip');
    expect(chips).toHaveLength(2);
    expect(chips[0].textContent).toContain('0.87');
    expect(chips[1].textContent).toContain('⚠');
    expect(chips[1].className).toContain('text-destructive');

    // 右栏返回值区（选中首个实例）
    const section = screen.getByTestId('instance-result-section');
    expect(section.textContent).toContain('Result');
    expect(section.textContent).toContain('"risk":0.87');
  });

  it('无返回值时不渲染 chip 与返回值区', () => {
    render(<Harness initialValue={INSTANCES} />);
    expect(screen.queryAllByTestId('instance-result-chip')).toHaveLength(0);
    expect(screen.queryByTestId('instance-result-section')).toBeNull();
  });

  it('孤儿容器：右栏挂降级提示（原命名空间已下线，可选全部函数）', () => {
    const orphanScope = { mode: 'free' as const, functions: SCOPE.functions, orphanKind: 'rate-window' };
    render(<Harness initialValue={INSTANCES} scope={orphanScope} />);
    expect(screen.getByTestId('instance-orphan-hint').textContent).toContain('rate-window');
    expect(screen.getByTestId('instance-orphan-hint').textContent).toContain('all functions are selectable');
  });

  it('无实例空态渲染引导文案', () => {
    render(<InstanceEditor instances={[]} functionScope={SCOPE} onChange={vi.fn()} />);
    expect(screen.getByText('No instances yet')).toBeTruthy();
    expect(screen.getByText('Select an instance on the left to edit')).toBeTruthy();
  });

  it('工具载荷带 documentationUrl 渲染文档入口（ADR-024 收口）；缺省不渲染', () => {
    const scopeWithDoc = {
      ...SCOPE,
      functions: SCOPE.functions.map((f) =>
        f.name === 'fraud_score' ? { ...f, documentationUrl: '/docs/functions/fraud' } : f,
      ),
    };
    render(<InstanceEditor instances={INSTANCES} functionScope={scopeWithDoc} onChange={vi.fn()} />);
    const link = screen.getByTestId('instance-documentation-link');
    expect(link.getAttribute('href')).toBe('/docs/functions/fraud');
    expect(link.getAttribute('target')).toBe('_blank');

    cleanup();
    render(<InstanceEditor instances={INSTANCES} functionScope={SCOPE} onChange={vi.fn()} />);
    expect(screen.queryByTestId('instance-documentation-link')).toBeNull();
  });
});

describe('InstanceEditor 依赖调度可视化（ADR-015 增补）', () => {
  const SCHEDULED: InstanceSchedule = {
    ok: true,
    layers: [['echo'], ['score']],
    hasEdges: true,
    depsByItem: { echo: [], score: ['echo'] },
  };

  it('分层徽标：echo=L1、score=L2，徽标随行渲染', () => {
    render(<Harness initialValue={INSTANCES} schedule={SCHEDULED} />);

    const rows = screen.getAllByTestId('instance-list-item');
    const echoRow = rows.find((row) => row.getAttribute('data-id') === 'i2')!;
    const scoreRow = rows.find((row) => row.getAttribute('data-id') === 'i1')!;
    expect(echoRow.querySelector('[data-testid="instance-layer-badge"]')!.textContent).toBe('L1');
    expect(scoreRow.querySelector('[data-testid="instance-layer-badge"]')!.textContent).toBe('L2');
  });

  it('零边快路径：不出层徽标', () => {
    render(
      <Harness
        initialValue={INSTANCES}
        schedule={{ ok: true, layers: [['score', 'echo']], hasEdges: false, depsByItem: { score: [], echo: [] } }}
      />,
    );
    expect(screen.queryAllByTestId('instance-layer-badge')).toHaveLength(0);
  });

  it('环依赖：左栏警告带列出环节点', () => {
    render(
      <Harness initialValue={INSTANCES} schedule={{ ok: false, error: 'CYCLE_DETECTED', keys: ['score', 'echo'] }} />,
    );
    const band = screen.getByTestId('instance-cycle-error');
    expect(band.textContent).toContain('Circular dependency detected');
    expect(band.textContent).toContain('score → echo');
  });

  it('未传 schedule：无徽标无警告带（行为不变）', () => {
    render(<Harness initialValue={INSTANCES} />);
    expect(screen.queryAllByTestId('instance-layer-badge')).toHaveLength(0);
    expect(screen.queryByTestId('instance-cycle-error')).toBeNull();
  });
});

describe('InstanceEditor duplicate（批 1 cf-7）', () => {
  it('复制实例：key 自动去重后缀 + kwargs/dependsOn 继承 + 选中新副本', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    const { container } = render(
      <InstanceEditor
        instances={[
          { id: 'i1', key: 'out_1', call: { $call: 'fraud_score', kwargs: { amount: 99 } }, dependsOn: ['out_0'] },
          { id: 'i2', key: 'out_2', call: { $call: 'fraud_score', kwargs: {} } },
        ]}
        functionScope={SCOPE}
        onChange={onChange}
      />,
    );
    // hover 第一行后点复制钮
    const row = container.querySelector('[data-id="i1"]')!;
    await user.hover(row);
    const btn = within(row as HTMLElement).getByTestId('instance-duplicate');
    await user.click(btn);
    expect(onChange).toHaveBeenCalledTimes(1);
    const next = onChange.mock.calls[0][0] as FunctionInstance[];
    expect(next).toHaveLength(3);
    expect(next[1].key).toBe('out_1-copy');
    expect(next[1].call.kwargs).toEqual({ amount: 99 });
    expect(next[1].dependsOn).toEqual(['out_0']);
    expect(next[1].id).not.toBe('i1');
  });

  it('key 冲突时后缀递增（-copy-2）', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    const { container } = render(
      <InstanceEditor
        instances={[
          { id: 'i1', key: 'out_1-copy', call: { $call: 'fraud_score', kwargs: {} } },
          { id: 'i2', key: 'out_1', call: { $call: 'fraud_score', kwargs: {} } },
        ]}
        functionScope={SCOPE}
        onChange={onChange}
      />,
    );
    const row = container.querySelector('[data-id="i2"]')!;
    await user.hover(row);
    await user.click(within(row as HTMLElement).getByTestId('instance-duplicate'));
    const next = onChange.mock.calls[0][0] as FunctionInstance[];
    expect(next[2].key).toBe('out_1-copy-2');
  });
});

describe('InstanceEditor 参数值生命周期（批 2 · 2.5.0）', () => {
  it('cf-1 行级必填红显：required 无值行 data-missing-required=true + 头部计数', () => {
    const scope = {
      mode: 'scoped',
      catalogProvided: true,
      functions: [
        {
          name: 'fraud_score',
          parameters: {
            type: 'object',
            properties: { amount: { type: 'number' }, tier: { type: 'string', default: 'GOLD' } },
            required: ['amount'],
          },
        },
      ],
    };
    const { container } = render(
      <InstanceEditor
        instances={[{ id: 'i1', key: 'out_1', call: { $call: 'fraud_score', kwargs: { tier: 'GOLD' } } }]}
        functionScope={scope as unknown as FunctionScope}
        onChange={vi.fn()}
      />,
    );
    expect(container.querySelector('[data-testid="param-row-amount"]')?.getAttribute('data-missing-required')).toBe(
      'true',
    );
    expect(container.querySelector('[data-testid="param-required-missing-count"]')?.textContent).toContain('1');
  });

  it('cf-2 default 预填：新增实例 kwargs 带 schema default', async () => {
    const user = userEvent.setup();
    const scope = {
      mode: 'scoped',
      catalogProvided: true,
      functions: [
        {
          name: 'fraud_score',
          parameters: {
            type: 'object',
            properties: { tier: { type: 'string', default: 'GOLD' }, weight: { type: 'number', default: 5 } },
          },
        },
      ],
    };
    const onChange = vi.fn();
    render(<InstanceEditor instances={[]} functionScope={scope as unknown as FunctionScope} onChange={onChange} />);
    await user.click(screen.getByTestId('instance-add'));
    const kwargs = (onChange.mock.calls[0][0][0] as FunctionInstance).call.kwargs;
    expect(kwargs).toEqual({ tier: 'GOLD', weight: 5 });
  });

  it('cf-4 drift 一键修复：missing 补类型缺省 + unrecognized 孤儿清除', async () => {
    const user = userEvent.setup();
    const scope = {
      mode: 'scoped',
      catalogProvided: true,
      functions: [
        {
          name: 'fraud_score',
          parameters: {
            type: 'object',
            properties: {
              amount: { type: 'number', default: 100 },
              flag: { type: 'boolean' },
              note: { type: 'string' },
            },
            required: ['amount', 'flag', 'note'],
          },
        },
      ],
    };
    const onChange = vi.fn();
    render(
      <InstanceEditor
        instances={[{ id: 'i1', key: 'out_1', call: { $call: 'fraud_score', kwargs: { orphan: 'x' } } }]}
        functionScope={scope as unknown as FunctionScope}
        driftByInstance={{ i1: { missing: 3, unrecognized: 1 } }}
        onChange={onChange}
      />,
    );
    await user.click(screen.getByTestId('instance-drift-fixup'));
    const arrCall = onChange.mock.calls.map((c) => c[0]).find((v) => Array.isArray(v));
    expect(arrCall).toBeTruthy();
    const kwargs = (arrCall as FunctionInstance[])[0].call.kwargs;
    expect(kwargs).toEqual({ amount: 100, flag: false, note: '' }); // default 优先，无 default 补类型缺省；orphan 清除
  });

  it('cf-5 切函数智能保留：同名同类型参数保留', async () => {
    const user = userEvent.setup();
    const scope = {
      mode: 'scoped',
      catalogProvided: true,
      functions: [
        {
          name: 'fn_a',
          parameters: { type: 'object', properties: { amount: { type: 'number' }, tier: { type: 'string' } } },
        },
        {
          name: 'fn_b',
          parameters: { type: 'object', properties: { amount: { type: 'number' }, note: { type: 'string' } } },
        },
      ],
    };
    const onChange = vi.fn();
    render(
      <InstanceEditor
        instances={[{ id: 'i1', key: 'out_1', call: { $call: 'fn_a', kwargs: { amount: 42, tier: 'GOLD' } } }]}
        functionScope={scope as unknown as FunctionScope}
        onChange={onChange}
      />,
    );
    // 打开 Function 下拉并选 fn_b（select-trigger 定位与既有用例同款）
    const fnTrigger = (screen.getByText('Function').closest('.grid') as HTMLElement).querySelector(
      '[data-slot="select-trigger"]',
    ) as HTMLElement;
    await user.click(fnTrigger);
    const option = [...document.querySelectorAll('[role="option"]')].find((o) => o.textContent?.includes('fn_b'));
    expect(option).toBeTruthy();
    await user.click(option!);
    const nextCall = (onChange.mock.calls[0][0][0] as FunctionInstance).call;
    expect(nextCall.$call).toBe('fn_b');
    expect(nextCall.kwargs).toEqual({ amount: 42 }); // 同名同类型保留，tier 丢弃
    expect(screen.getByTestId('instance-reset-hint').textContent).toContain('1');
  });
});
