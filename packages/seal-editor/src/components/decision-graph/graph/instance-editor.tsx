import { PlusSquareOutlined, UnorderedListOutlined } from '#icons';
import { Alert, AlertTitle } from '#reui/alert';
import { Empty, EmptyContent, EmptyMedia, EmptyTitle } from '#reui/empty';
import clsx from 'clsx';
import { CopyIcon } from 'lucide-react';
import React, { useMemo, useState } from 'react';

import type { FunctionScope, InstanceSchedule } from '../../../helpers/custom-function-schema';
import { computeInstanceDependencyDrift } from '../../../helpers/custom-function-schema';
import { useT } from '../../../theming/i18n';
import { Button, Input, Select, Switch, Tag, Tooltip, Typography } from '../../primitives';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '../../ui/dialog';
import { TypedInput, coerceToTypedValue } from './typed-input';
import type { TypedValue } from './typed-input';

/** 函数实例（规范形一行） */
export type FunctionInstance = {
  id: string;
  /** 输出绑定键 */
  key: string;
  /** 规范形调用 {$call, kwargs} */
  call: { $call: string; kwargs: Record<string, unknown> };
  /** ADR-015 增补：显式依赖声明（additive 预留） */
  dependsOn?: string[];
};

export type InstanceDriftSummary = { missing: number; unrecognized: number };

/** 实例返回值预览：截断单行 + 完整 JSON tooltip（error 形态红显） */
export const resultPreview = (value: unknown, max = 42): string => {
  let text: string;
  try {
    text = typeof value === 'string' ? value : (JSON.stringify(value) ?? 'null');
  } catch {
    text = String(value);
  }
  return text.length > max ? `${text.slice(0, max)}…` : text;
};

export const isErrorResult = (value: unknown): boolean =>
  value !== null && typeof value === 'object' && !Array.isArray(value) && 'error' in (value as Record<string, unknown>);

export type InstanceRunState = {
  running: boolean;
  output?: unknown;
  isError?: boolean;
  ranAt?: string;
};

type InstanceEditorProps = {
  instances: FunctionInstance[];
  functionScope: FunctionScope;
  /** 批 3 cf-8：单实例试跑触发（tab 层负责执行；本实例缺参时钮禁用） */
  onRunRequest?: () => void;
  /** 批 3 cf-8：试跑状态（就地回显，不写回 simulator） */
  instanceRunState?: InstanceRunState | null;
  disabled?: boolean;
  /** 引用模式字段路径（输入节点 InputContract 字段树投影；空 = 引用模式隐藏） */
  fieldPaths?: string[];
  /** 实例级参数漂移（行 id → 缺参/未识别计数），供列表点标 */
  driftByInstance?: Record<string, InstanceDriftSummary>;
  /** 重复输出键清单（并行归集覆盖警告） */
  duplicateKeys?: string[];
  /** 上次仿真的实例返回值（key → value；trace.output 投影，run-scoped） */
  outputsByKey?: Record<string, unknown>;
  /** 实例依赖调度结果（Kahn 分层；tab 由 computeInstanceSchedule 计算） */
  schedule?: InstanceSchedule;
  /** 所属节点 id（parameterOptions 节点级键 `${nodeId}/${param}` 解析用） */
  nodeId?: string;
  /** 动态参数选项（tab 层从编辑器 store 读取下传——本组件保持 store-free 可裸渲染） */
  parameterOptions?: Record<string, string[]>;
  onChange: (instances: FunctionInstance[]) => void;
};

/** 主从编辑器：左栏实例列表 + 右侧单实例编辑器（TypedInput 三模式）。
 *  自管理 selectedId（内部 useState），不需外部 selectedId prop。 */
export const InstanceEditor: React.FC<InstanceEditorProps> = ({
  instances,
  functionScope,
  disabled,
  fieldPaths,
  driftByInstance,
  duplicateKeys,
  outputsByKey,
  schedule,
  nodeId,
  parameterOptions: parameterOptionsProp,
  onRunRequest,
  instanceRunState,
  onChange,
}) => {
  const t = useT();
  const parameterOptions = parameterOptionsProp ?? {};
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const functions = functionScope.functions;
  const selected = useMemo(
    () => instances.find((inst) => inst.id === selectedId) ?? instances[0] ?? null,
    [instances, selectedId],
  );

  const fnOptions = useMemo(
    () => functions.map((f: any) => ({ value: f.name as string, label: f.name as string })),
    [functions],
  );

  const updateInstance = (id: string, patch: Partial<FunctionInstance>) => {
    onChange(instances.map((inst) => (inst.id === id ? { ...inst, ...patch } : inst)));
  };

  const addInstance = () => {
    const fn = functions[0];
    // 批 2 cf-2：schema default 预填（ComfyUI 惯例——新增实例即带默认参数值）
    const kwargs: Record<string, unknown> = {};
    const props = fn?.parameters?.properties ?? {};
    for (const [k, def] of Object.entries(props)) {
      if (def && def.default !== undefined) kwargs[k] = def.default;
    }
    const id = crypto.randomUUID();
    const next = [...instances, { id, key: `output_${instances.length + 1}`, call: { $call: fn?.name ?? '', kwargs } }];
    onChange(next);
    setSelectedId(id);
  };

  /** 批 2 cf-4：类型缺省值（drift 修复的补值兜底——无 schema default 时） */
  const typeDefaultValue = (type: string): unknown =>
    type === 'number' ? 0 : type === 'boolean' ? false : type === 'object' ? {} : type === 'array' ? [] : '';

  /** 批 2 cf-4：按当前签名一键修复 drift（missing 补 default/类型缺省，unrecognized 孤儿清除；一次 undo 会话） */
  const fixupToSignature = () => {
    if (!selected || !selectedFn) return;
    const props = selectedFn.parameters?.properties ?? {};
    const nextKwargs: Record<string, unknown> = {};
    let added = 0;
    for (const name of paramNames) {
      const raw = selected.call.kwargs[name];
      if (raw === undefined || raw === null) {
        const def = props[name]?.default;
        nextKwargs[name] =
          def !== undefined
            ? def
            : typeDefaultValue(typeof props[name]?.type === 'string' ? props[name].type : 'string');
        added += 1;
      } else {
        nextKwargs[name] = raw;
      }
    }
    const removed = Object.keys(selected.call.kwargs).filter((k) => !paramNames.includes(k)).length;
    updateInstance(selected.id, { call: { ...selected.call, kwargs: nextKwargs } });
    setFixupHint({ added, removed });
  };

  const removeInstance = (id: string) => {
    const next = instances.filter((inst) => inst.id !== id);
    onChange(next);
    if (selectedId === id) {
      setSelectedId(next[0]?.id ?? null);
    }
  };

  /** verdict 批 1 cf-7：实例复制——深拷贝 kwargs/dependsOn，key 自动去重后缀，选中新副本 */
  const duplicateInstance = (id: string) => {
    const inst = instances.find((item) => item.id === id);
    if (!inst || disabled) return;
    const taken = new Set(instances.map((item) => item.key));
    const baseKey = `${inst.key || 'instance'}-copy`;
    let key = baseKey;
    let n = 2;
    while (taken.has(key)) {
      key = `${baseKey}-${n++}`;
    }
    const next: FunctionInstance = {
      ...inst,
      id: crypto.randomUUID(),
      key,
      call: { ...inst.call, kwargs: { ...inst.call.kwargs } },
      dependsOn: inst.dependsOn ? [...inst.dependsOn] : undefined,
    };
    const idx = instances.findIndex((item) => item.id === id);
    onChange([...instances.slice(0, idx + 1), next, ...instances.slice(idx + 1)]);
    setSelectedId(next.id);
  };

  const selectedFn = selected ? functions.find((f: any) => f.name === selected.call.$call) : undefined;
  // 孤儿容器降级（可见集放大 = UX 供给非安全围栏，授权在服务端 registry）
  const orphanKind = functionScope.orphanKind;
  // 函数缺失态：$call 未登记（作用域为空或名称失配）——右栏仍须渲染可编辑控件，
  // 否则新增实例后右侧一片空白（作用域空时 addInstance 只能落 $call: ''）
  const selectedFnMissing = !!selected && !selectedFn;
  // 未登记的 $call 以合成选项回显在下拉里（可读原名而非空选择）
  const fnDisplayOptions = useMemo(() => {
    if (!selected || !selected.call.$call || fnOptions.some((option) => option.value === selected.call.$call)) {
      return fnOptions;
    }
    return [{ value: selected.call.$call, label: selected.call.$call }, ...fnOptions];
  }, [fnOptions, selected]);
  /** 批 2 cf-3：签名预览——下拉项两行（函数名 + 参数类型签名摘要；description 由函数目录带出） */
  const fnOptionRender = useMemo(
    () =>
      ({ data }: { data: { value: unknown; label?: React.ReactNode } }) => {
        const fn = functions.find((f: { name?: string }) => f.name === data.value);
        const props = fn?.parameters?.properties ?? {};
        const sig = Object.keys(props)
          .map((k) => `${k}: ${typeof props[k]?.type === 'string' ? props[k].type : 'string'}`)
          .join(', ');
        return (
          <div className='flex min-w-0 max-w-[420px] flex-col py-0.5'>
            <span className='truncate font-mono text-xs'>
              {String(data.value)}
              {sig ? `(${sig})` : '()'}
            </span>
            {fn?.description ? <span className='truncate text-[10px] opacity-60'>{fn.description}</span> : null}
          </div>
        );
      },
    [functions],
  );
  const paramNames = useMemo(
    () => (selectedFn ? Object.keys(selectedFn.parameters?.properties ?? {}) : []),
    [selectedFn],
  );
  const requiredParams = useMemo(
    () => new Set((selectedFn?.parameters?.required as string[] | undefined) ?? []),
    [selectedFn],
  );
  const selectedDrift = selected ? driftByInstance?.[selected.id] : undefined;
  const selectedIsDup = selected ? (duplicateKeys?.includes(selected.key) ?? false) : false;

  // 依赖声明漂移（ADR-015 增补 UI 面）：悬空 dependsOn（error）/ 声明未引用（info）。
  // 环与分层由 computeInstanceSchedule 覆盖（左栏警示带），此处不重复。
  const dependencyDrift = useMemo(() => computeInstanceDependencyDrift(instances), [instances]);
  const selectedDangling = useMemo(
    () => (selected ? dependencyDrift.danglingDependsOn.filter((d) => d.instanceId === selected.id) : []),
    [dependencyDrift, selected],
  );
  const selectedUnused = useMemo(
    () => (selected ? dependencyDrift.declaredUnused.filter((d) => d.instanceId === selected.id) : []),
    [dependencyDrift, selected],
  );
  const dependencyOptions = useMemo(() => {
    if (!selected) return [];
    const declared = new Set(selected.dependsOn ?? []);
    return instances
      .filter((inst) => inst.id !== selected.id && inst.key && !declared.has(inst.key))
      .map((inst) => ({ value: inst.key, label: inst.key }));
  }, [instances, selected]);

  // 引用源（C2）：兄弟实例键 → `$.<key>`；上次仿真输出为对象时展开一级字段 → `$.<key>.<field>`。
  // 点击行为：聚焦参数存在 → 直接写入该参数（expression 信封，onClick 冒泡追踪的活跃行）；
  // 未聚焦参数 → 回退复制。宿主粘贴进 args 表达式同样建隐式依赖边（ADR-015 增补）。
  const [copiedRef, setCopiedRef] = useState<string | null>(null);
  const [activeParamName, setActiveParamName] = useState<string | null>(null);
  /** 批 2 cf-4：drift 修复结果提示（+补/清 计数） */
  const [fixupHint, setFixupHint] = useState<{ added: number; removed: number } | null>(null);
  /** 批 3 run-gate：缺参补齐面板（Run 触发 → 集中补齐 → 持久写回 → 执行） */
  const [runGateOpen, setRunGateOpen] = useState(false);
  const [gateValues, setGateValues] = useState<Record<string, unknown>>({});
  /** 批 2 cf-5：切函数智能保留提示（kept 同名保留 / dropped 丢弃） */
  const [resetHint, setResetHint] = useState<{ kept: number; dropped: number } | null>(null);
  /** 批 2 cf-1：必填缺值行级计数 */
  const missingRequiredCount = selected
    ? paramNames.filter((name) => {
        if (!requiredParams.has(name)) return false;
        const raw = selected.call.kwargs[name];
        return raw === undefined || raw === null || raw === '';
      }).length
    : 0;
  /** 批 3 run-gate：缺值必填清单（面板行数据源） */
  const missingRequiredNames = useMemo(() => {
    if (!selected) return [] as string[];
    return paramNames.filter((name) => {
      if (!requiredParams.has(name)) return false;
      const raw = selected.call.kwargs[name];
      return raw === undefined || raw === null || raw === '';
    });
  }, [selected, paramNames, requiredParams]);

  /** run-gate：类型感知缺省输入值 */
  const gateDefault = (name: string): unknown => {
    const def = selectedFn?.parameters?.properties?.[name];
    const type = typeof def?.type === 'string' ? def.type : 'string';
    if (def?.default !== undefined) return def.default;
    return typeDefaultValue(type);
  };

  const openRunGate = () => {
    if (missingRequiredNames.length === 0) {
      onRunRequest?.();
      return;
    }
    // 预填 default/类型缺省（用户可改后 Run）
    const seed: Record<string, unknown> = {};
    for (const name of missingRequiredNames) seed[name] = gateDefault(name);
    setGateValues(seed);
    setRunGateOpen(true);
  };

  /** run-gate 确认：批量写回 kwargs（持久化，一次 undo 会话）→ 关面板 → 执行 */
  const confirmRunGate = () => {
    if (!selected) return;
    updateInstance(selected.id, {
      call: { ...selected.call, kwargs: { ...selected.call.kwargs, ...gateValues } },
    });
    setRunGateOpen(false);
    setGateValues({});
    // 写回后下一帧执行（props onRunRequest 由 tab 层触发全图执行）
    window.setTimeout(() => onRunRequest?.(), 0);
  };
  const copyRef = (ref: string) => {
    void navigator.clipboard?.writeText(ref).catch(() => {});
    setCopiedRef(ref);
    window.setTimeout(() => setCopiedRef((cur) => (cur === ref ? null : cur)), 1200);
  };
  const applyReference = (ref: string) => {
    if (!selected || !activeParamName) {
      copyRef(ref);
      return;
    }
    updateInstance(selected.id, {
      call: {
        ...selected.call,
        kwargs: { ...selected.call.kwargs, [activeParamName]: { mode: 'expression', value: ref } },
      },
    });
  };
  const referenceChips = useMemo(() => {
    if (!selected) return [] as { ref: string; hint?: string }[];
    return instances
      .filter((inst) => inst.id !== selected.id && inst.key)
      .flatMap((inst) => {
        const base = { ref: `$.${inst.key}` };
        const output = outputsByKey?.[inst.key];
        if (output !== null && typeof output === 'object' && !Array.isArray(output)) {
          const fields = Object.keys(output as Record<string, unknown>).slice(0, 12);
          return [base, ...fields.map((field) => ({ ref: `$.${inst.key}.${field}`, hint: inst.key }))];
        }
        return [base];
      });
  }, [instances, selected, outputsByKey]);

  // 依赖调度投影（ADR-015 增补）：分层号 → 列表徽标；环 → 左栏警告带。
  // DUPLICATE_OUTPUT 不在此呈现（duplicateKeys 通道已覆盖）；零边快路径不出徽标。
  const scheduleOk = schedule && schedule.ok ? schedule : undefined;
  const hasEdges = scheduleOk?.hasEdges ?? false;
  const layerByKey = useMemo(() => {
    const map: Record<string, number> = {};
    if (scheduleOk?.hasEdges) {
      scheduleOk.layers.forEach((layer, i) => {
        for (const key of layer) map[key] = i + 1;
      });
    }
    return map;
  }, [scheduleOk]);

  return (
    <>
      <div className='flex min-h-[320px] flex-1 gap-3 overflow-hidden px-3 pb-3'>
        {/* 左栏：实例列表（卡片 + 双行行项 + 漂移/重复点标 + 悬停删除） */}
        <div className='flex w-56 shrink-0 flex-col overflow-hidden rounded-lg border border-border bg-card'>
          <div className='flex shrink-0 items-center justify-between border-b border-border px-2.5 py-1.5'>
            <Typography.Text className='text-[11px] font-medium uppercase tracking-wide opacity-60'>
              {t('cf.instanceOverview')} · {instances.length}
            </Typography.Text>
            <Button
              size='small'
              type='link'
              className='!px-1 !py-0'
              disabled={disabled}
              onClick={addInstance}
              aria-label={t('cf.addInstance')}
              data-testid='instance-add'
            >
              + {t('cf.addInstance')}
            </Button>
          </div>
          {schedule && !schedule.ok && schedule.error === 'CYCLE_DETECTED' && (
            <Alert
              variant='destructive'
              data-testid='instance-cycle-error'
              className='shrink-0 gap-x-2 rounded-none border-x-0 border-b-0 border-t px-2.5 py-1.5 text-[11px]'
            >
              <AlertTitle className='font-normal leading-snug'>
                {t('cf.scheduleCycleError', { keys: schedule.keys.join(' → ') })}
              </AlertTitle>
            </Alert>
          )}
          <div className='min-h-0 flex-1 overflow-y-auto p-1.5'>
            {instances.map((inst) => {
              const fn = functions.find((f: any) => f.name === inst.call.$call);
              const drift = driftByInstance?.[inst.id];
              const isDup = duplicateKeys?.includes(inst.key) ?? false;
              const layer = hasEdges ? layerByKey[inst.key] : undefined;
              const instDeps = scheduleOk?.depsByItem[inst.key] ?? [];
              const isSelected = selected?.id === inst.id;
              return (
                <div
                  key={inst.id}
                  role='button'
                  tabIndex={0}
                  data-testid='instance-list-item'
                  data-id={inst.id}
                  aria-selected={isSelected}
                  className={`group relative mb-1 cursor-pointer rounded-md border px-2 py-1.5 transition-colors ${
                    isSelected
                      ? 'border-primary/40 bg-primary/10'
                      : 'border-transparent hover:border-border hover:bg-muted/60'
                  } ${disabled ? 'cursor-default opacity-60' : ''}`}
                  onClick={() => setSelectedId(inst.id)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setSelectedId(inst.id);
                    }
                  }}
                >
                  <div className='flex items-center gap-1.5'>
                    <span className='min-w-0 flex-1 truncate text-xs font-medium'>{fn?.name ?? inst.call.$call}</span>
                    {isDup ? (
                      <Tooltip title={t('cf.duplicateKeyError')}>
                        <span
                          data-testid='instance-dup-dot'
                          aria-label={t('cf.duplicateKeyError')}
                          className='inline-block size-1.5 shrink-0 rounded-full bg-destructive'
                        />
                      </Tooltip>
                    ) : drift ? (
                      <Tooltip
                        title={`${t('cf.argsDriftMissing')} ${drift.missing} · ${t('cf.argsDriftUnrecognized')} ${drift.unrecognized}`}
                      >
                        <span
                          data-testid='instance-drift-dot'
                          className='inline-block size-1.5 shrink-0 rounded-full bg-amber-500'
                        />
                      </Tooltip>
                    ) : null}
                  </div>
                  <div className='mt-0.5 flex items-center gap-1'>
                    <span className='min-w-0 flex-1 truncate text-[10px] opacity-50'>→ {inst.key}</span>
                    {layer !== undefined && (
                      <Tooltip
                        title={
                          instDeps.length > 0
                            ? `${t('cf.instanceLayerHint', { layer })} · ${t('cf.dependsOn')}: ${instDeps.join(', ')}`
                            : t('cf.instanceLayerHint', { layer })
                        }
                      >
                        <span
                          data-testid='instance-layer-badge'
                          className='shrink-0 rounded bg-muted/70 px-1 font-mono text-[10px] opacity-80'
                        >
                          L{layer}
                        </span>
                      </Tooltip>
                    )}
                    {outputsByKey && inst.key in outputsByKey && (
                      <Tooltip title={t('cf.lastRunHint')}>
                        <span
                          data-testid='instance-result-chip'
                          className={`max-w-24 truncate rounded px-1 font-mono text-[10px] ${
                            isErrorResult(outputsByKey[inst.key])
                              ? 'bg-destructive/10 text-destructive'
                              : 'bg-muted/70 text-muted-foreground'
                          }`}
                        >
                          {isErrorResult(outputsByKey[inst.key]) ? '⚠ ' : ''}
                          {resultPreview(outputsByKey[inst.key], 24)}
                        </span>
                      </Tooltip>
                    )}
                    {!disabled && (
                      <>
                        <button
                          type='button'
                          className='shrink-0 opacity-0 transition-opacity hover:opacity-100 focus:opacity-100 group-hover:opacity-60'
                          aria-label={t('cf.duplicateInstance')}
                          title={t('cf.duplicateInstance')}
                          data-testid='instance-duplicate'
                          onClick={(e) => {
                            e.stopPropagation();
                            duplicateInstance(inst.id);
                          }}
                        >
                          <CopyIcon className='size-3' />
                        </button>
                        <button
                          type='button'
                          className='shrink-0 text-[10px] opacity-0 transition-opacity hover:opacity-100 focus:opacity-100 group-hover:opacity-60'
                          aria-label='remove'
                          data-testid='instance-remove'
                          onClick={(e) => {
                            e.stopPropagation();
                            removeInstance(inst.id);
                          }}
                        >
                          ✕
                        </button>
                      </>
                    )}
                  </div>
                </div>
              );
            })}
            {instances.length === 0 && (
              <Empty className='gap-1 border-0 p-3'>
                <EmptyMedia variant='icon' className='size-7 rounded-md [&_svg:not([class*=size-])]:size-3.5'>
                  <UnorderedListOutlined />
                </EmptyMedia>
                <EmptyTitle className='text-xs font-normal opacity-60'>{t('cf.instanceEmpty')}</EmptyTitle>
              </Empty>
            )}
          </div>
        </div>

        {/* 右栏：选中实例的参数绑定编辑器（头部 + 键 + 参数区）。
          selectedFn 缺失（未登记函数/作用域空）仍渲染——函数可重选、键可改 */}
        <div className='min-h-0 min-w-0 flex-1 overflow-y-auto rounded-lg border border-border bg-card'>
          {selected ? (
            <div className='flex flex-col gap-4 p-3.5'>
              {/* 头部：函数选择 + 描述 + 输出键 */}
              <div className='flex flex-col gap-2.5'>
                <div className='grid grid-cols-[120px_minmax(0,1fr)] items-center gap-2'>
                  <Typography.Text className='text-xs opacity-70'>{t('cf.function')}</Typography.Text>
                  <div data-testid='instance-fn-select' className='min-w-0'>
                    <Select
                      disabled={disabled}
                      value={selected.call.$call || undefined}
                      placeholder={t('cf.function')}
                      optionRender={fnOptionRender}
                      onChange={(v: string) => {
                        // 批 2 cf-5（用户裁定语义）：切函数智能保留——同名且同类型参数保留，其余丢弃
                        const nextFn = functions.find((f: { name?: string }) => f.name === v);
                        const nextProps = nextFn?.parameters?.properties ?? {};
                        const oldProps = selectedFn?.parameters?.properties ?? {};
                        const kept: Record<string, unknown> = {};
                        let dropped = 0;
                        for (const [k, val] of Object.entries(selected.call.kwargs)) {
                          if (k in nextProps) {
                            const oldT = typeof oldProps[k]?.type === 'string' ? oldProps[k].type : 'string';
                            const newT = typeof nextProps[k]?.type === 'string' ? nextProps[k].type : 'string';
                            if (oldT === newT) {
                              kept[k] = val;
                              continue;
                            }
                          }
                          dropped += 1;
                        }
                        updateInstance(selected.id, { call: { $call: v, kwargs: kept } });
                        setResetHint({ kept: Object.keys(kept).length, dropped });
                      }}
                      options={fnDisplayOptions}
                    />
                  </div>
                </div>
                {selectedFnMissing && (
                  <Typography.Text
                    data-testid='instance-fn-missing'
                    className='pl-[122px] text-[11px] text-amber-700 dark:text-amber-400'
                  >
                    {functions.length === 0
                      ? functionScope.catalogProvided
                        ? t('cf.catalogEmptyMisconfigured')
                        : t('cf.noFunctionsInScope')
                      : t('cf.unknownFunction')}
                  </Typography.Text>
                )}
                {onRunRequest && (
                  <div className='flex justify-end'>
                    <Button
                      size='small'
                      type='primary'
                      disabled={disabled || !!instanceRunState?.running}
                      title={
                        missingRequiredCount > 0
                          ? t('cf.requiredMissingCount', { count: missingRequiredCount })
                          : t('cf.runInstance')
                      }
                      data-testid='instance-run'
                      onClick={openRunGate}
                    >
                      {instanceRunState?.running ? '…' : '▶'} {t('cf.runInstance')}
                    </Button>
                  </div>
                )}
                {resetHint && (
                  <Typography.Text data-testid='instance-reset-hint' className='pl-[122px] text-[11px] opacity-60'>
                    {t('cf.paramResetHint', { kept: resetHint.kept, dropped: resetHint.dropped })}
                  </Typography.Text>
                )}
                {orphanKind && (
                  <Typography.Text
                    data-testid='instance-orphan-hint'
                    className='pl-[122px] text-[11px] text-amber-700 dark:text-amber-400'
                  >
                    {t('cf.orphanScopeHint', { kind: orphanKind })}
                  </Typography.Text>
                )}
                {selectedFn && typeof selectedFn.description === 'string' && selectedFn.description && (
                  <div className='pl-[122px] text-[11px] leading-relaxed opacity-50'>{selectedFn.description}</div>
                )}
                {/* ADR-024 开放问题收口：工具载荷带 documentationUrl 时渲染文档入口
                  （载荷字段经 parse 原样透传，此前消费端缺；与图节点 ⋯ 菜单
                  Documentation 项同语义） */}
                {selectedFn && typeof selectedFn.documentationUrl === 'string' && selectedFn.documentationUrl && (
                  <div className='pl-[122px]'>
                    <a
                      href={selectedFn.documentationUrl}
                      target='_blank'
                      rel='noreferrer'
                      data-testid='instance-documentation-link'
                      className='text-[11px] text-primary underline-offset-2 hover:underline'
                    >
                      {t('cf.documentation')} ↗
                    </a>
                  </div>
                )}
                <div className='grid grid-cols-[120px_minmax(0,1fr)] items-center gap-2'>
                  <Typography.Text className='text-xs opacity-70'>{t('cf.paramKey')}</Typography.Text>
                  <div className='flex flex-col gap-1'>
                    <Input
                      disabled={disabled}
                      data-testid='instance-key-input'
                      value={selected.key}
                      onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                        updateInstance(selected.id, { key: e.target.value })
                      }
                    />
                    {selectedIsDup && (
                      <Typography.Text data-testid='instance-key-dup' className='text-[11px] text-destructive'>
                        {t('cf.duplicateKeyError')}
                      </Typography.Text>
                    )}
                  </div>
                </div>
                <div className='grid grid-cols-[120px_minmax(0,1fr)] items-start gap-2'>
                  <Typography.Text className='pt-1.5 text-xs opacity-70'>{t('cf.dependsOn')}</Typography.Text>
                  <div className='flex flex-col gap-1.5'>
                    {(selected.dependsOn?.length ?? 0) > 0 && (
                      <div className='flex flex-wrap gap-1' data-testid='instance-depends-on-tags'>
                        {selected.dependsOn!.map((dep) => {
                          const dangling = selectedDangling.some((d) => d.dep === dep);
                          return (
                            <Tag
                              key={dep}
                              className={`border font-mono text-[10px] ${
                                dangling
                                  ? 'border-destructive/50 bg-destructive/10 text-destructive'
                                  : 'border-border bg-muted/60'
                              }`}
                            >
                              {dep}
                              {!disabled && (
                                <button
                                  type='button'
                                  aria-label={t('cf.dependsOnRemove', { dep })}
                                  data-testid={`instance-depends-on-remove-${dep}`}
                                  className='ml-0.5 opacity-50 hover:opacity-100'
                                  onClick={() =>
                                    updateInstance(selected.id, {
                                      dependsOn: selected.dependsOn!.filter((d) => d !== dep),
                                    })
                                  }
                                >
                                  ×
                                </button>
                              )}
                            </Tag>
                          );
                        })}
                      </div>
                    )}
                    <Select
                      disabled={disabled}
                      value={undefined}
                      placeholder={t('cf.dependsOnAdd')}
                      onChange={(v: string) => {
                        updateInstance(selected.id, { dependsOn: [...(selected.dependsOn ?? []), v] });
                      }}
                      options={dependencyOptions}
                    />
                    {selectedDangling.map((d) => (
                      <Typography.Text
                        key={d.dep}
                        data-testid={`instance-depends-on-dangling-${d.dep}`}
                        className='text-[11px] text-destructive'
                      >
                        {t('cf.dependsOnDangling', { dep: d.dep })}
                      </Typography.Text>
                    ))}
                    {selectedUnused.length > 0 && (
                      <Typography.Text data-testid='instance-depends-on-unused' className='text-[11px] opacity-60'>
                        {t('cf.dependsOnUnused', { deps: selectedUnused.map((d) => d.dep).join(', ') })}
                      </Typography.Text>
                    )}
                  </div>
                </div>
              </div>

              {/* 引用源：兄弟实例键（及仿真输出一级字段）→ 点击复制 `$.` 引用，粘贴进 args 即建隐式依赖边 */}
              {referenceChips.length > 0 && (
                <div className='flex flex-col gap-1.5' data-testid='instance-reference-sources'>
                  <div className='flex items-baseline justify-between gap-2'>
                    <Typography.Text className='text-xs opacity-70'>{t('cf.referenceSources')}</Typography.Text>
                    <Typography.Text className='text-[10px] opacity-40'>{t('cf.referenceSourcesHint')}</Typography.Text>
                  </div>
                  <div className='flex flex-wrap gap-1'>
                    {referenceChips.map((chip) => (
                      <button
                        key={chip.ref}
                        type='button'
                        title={
                          activeParamName ? t('cf.referenceInsert', { param: activeParamName }) : t('cf.referenceCopy')
                        }
                        data-testid={`reference-chip-${chip.ref}`}
                        className='cursor-pointer rounded-sm border border-border bg-muted/40 px-1.5 py-0.5 font-mono text-[10px] hover:bg-muted/80'
                        onClick={() => applyReference(chip.ref)}
                      >
                        {chip.ref}
                        {copiedRef === chip.ref && <span className='ml-1 opacity-60'>{t('cf.referenceCopied')}</span>}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* 批 3 cf-8：单实例试跑结果（就地回显，不写回 simulator） */}
              {instanceRunState && !instanceRunState.running && instanceRunState.ranAt && (
                <div className='flex flex-col gap-1.5' data-testid='instance-run-result'>
                  <div className='flex items-baseline justify-between gap-2'>
                    <Typography.Text className='text-xs opacity-70'>{t('cf.instanceRunTag')}</Typography.Text>
                    <Typography.Text className='text-[10px] opacity-40'>{instanceRunState.ranAt}</Typography.Text>
                  </div>
                  <pre
                    className={`max-h-40 overflow-auto rounded-md border px-2.5 py-2 font-mono text-[11px] leading-relaxed ${
                      instanceRunState.isError
                        ? 'border-destructive/40 bg-destructive/10 text-destructive'
                        : 'border-border bg-muted/40'
                    }`}
                  >
                    {resultPreview(instanceRunState.output, 2000)}
                  </pre>
                </div>
              )}

              {/* 返回值：上次仿真的实例结果（run-scoped；error 形态红显） */}
              {outputsByKey && selected.key in outputsByKey && (
                <div className='flex flex-col gap-1.5' data-testid='instance-result-section'>
                  <div className='flex items-baseline justify-between gap-2'>
                    <Typography.Text className='text-xs opacity-70'>{t('cf.result')}</Typography.Text>
                    <Typography.Text className='text-[10px] opacity-40'>{t('cf.lastRunHint')}</Typography.Text>
                  </div>
                  <pre
                    className={`max-h-40 overflow-auto rounded-md border px-2.5 py-2 font-mono text-[11px] leading-relaxed ${
                      isErrorResult(outputsByKey[selected.key])
                        ? 'border-destructive/40 bg-destructive/10 text-destructive'
                        : 'border-border bg-muted/40'
                    }`}
                  >
                    {resultPreview(outputsByKey[selected.key], 2000)}
                  </pre>
                </div>
              )}

              {/* 参数区：声明序参数行（名称 + 必填星 + 类型标）× TypedInput */}
              {paramNames.length > 0 && (
                <>
                  <div className='flex items-baseline justify-between border-t border-border pt-3'>
                    <Typography.Text className='text-[11px] font-medium uppercase tracking-wide opacity-60'>
                      {t('cf.paramSection')}
                    </Typography.Text>
                    {missingRequiredCount > 0 && (
                      <Typography.Text
                        data-testid='param-required-missing-count'
                        className='text-[11px] text-destructive'
                      >
                        {t('cf.requiredMissingCount', { count: missingRequiredCount })}
                      </Typography.Text>
                    )}
                  </div>
                  <div className='flex flex-col gap-2.5'>
                    {paramNames.map((name) => {
                      const paramDef = selectedFn?.parameters?.properties?.[name];
                      const paramType = typeof paramDef?.type === 'string' ? paramDef.type : 'string';
                      const typed: TypedValue = coerceToTypedValue(selected.call.kwargs[name]);

                      return (
                        <div
                          key={name}
                          data-testid={`param-row-${name}`}
                          data-missing-required={
                            requiredParams.has(name) &&
                            (() => {
                              const raw = selected.call.kwargs[name];
                              return raw === undefined || raw === null || raw === '';
                            })()
                              ? 'true'
                              : undefined
                          }
                          className={clsx(
                            'grid grid-cols-[120px_minmax(0,1fr)] items-center gap-2 rounded-md border',
                            activeParamName === name && 'bg-[var(--seal-color-warning-bg)]',
                            // 批 2 cf-1：必填缺值行级红显
                            requiredParams.has(name) &&
                              (() => {
                                const raw = selected.call.kwargs[name];
                                return raw === undefined || raw === null || raw === '';
                              })()
                              ? 'border-destructive/40 bg-destructive/5'
                              : 'border-transparent',
                          )}
                          onClick={() => setActiveParamName(name)}
                        >
                          {/* 批 3：缺值必填行内联上游引用 chips（点击写 reference 信封） */}
                          {requiredParams.has(name) &&
                            selected.call.kwargs[name] === undefined &&
                            referenceChips.length > 0 && (
                              <div className='col-span-2 flex flex-wrap gap-1 pb-1' data-testid={`param-refs-${name}`}>
                                {referenceChips.slice(0, 6).map((chip) => (
                                  <button
                                    key={chip.ref}
                                    type='button'
                                    className='cursor-pointer rounded-sm border border-border bg-muted/40 px-1.5 py-0.5 font-mono text-[10px] hover:bg-muted/80'
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setActiveParamName(name);
                                      applyReference(chip.ref);
                                    }}
                                  >
                                    {chip.ref}
                                  </button>
                                ))}
                              </div>
                            )}
                          <div className='flex min-w-0 items-center gap-1'>
                            <Typography.Text
                              className='truncate text-xs opacity-70'
                              ellipsis
                              title={paramDef?.title ? name : undefined}
                            >
                              {paramDef?.title ? String(paramDef.title) : name}
                            </Typography.Text>
                            {requiredParams.has(name) && (
                              <span className='shrink-0 text-destructive' title={t('cf.paramRequired')}>
                                *
                              </span>
                            )}
                            <Tag className='shrink-0 border border-border bg-muted/40 text-[9px] uppercase opacity-60'>
                              {paramType}
                            </Tag>
                          </div>
                          <TypedInput
                            parameterType={paramType}
                            options={
                              parameterOptions?.[`${nodeId}/${name}`] ??
                              parameterOptions?.[`${selected.call.$call}/${name}`]
                            }
                            value={typed}
                            disabled={disabled}
                            fieldPaths={fieldPaths}
                            onChange={(tv: TypedValue) =>
                              updateInstance(selected.id, {
                                call: {
                                  ...selected.call,
                                  kwargs: {
                                    ...selected.call.kwargs,
                                    // 全量形态化（typed-input-spec §2.1 落地，ADR-016 步骤 2）：
                                    // 三模式恒写信封——引擎 1.1.0 原生拆包（literal 原样绑定/
                                    // reference 路径解析），expression 信封由执行边界展开
                                    [name]: tv,
                                  },
                                },
                              })
                            }
                          />
                        </div>
                      );
                    })}
                  </div>
                </>
              )}
              {selectedFn && paramNames.length === 0 && (
                <Typography.Text className='text-xs opacity-50'>{t('cf.noParams')}</Typography.Text>
              )}
              {selectedDrift && (
                <div className='flex items-center gap-2' data-testid='instance-drift-hint'>
                  <Typography.Text className='text-[11px] text-amber-700 dark:text-amber-400'>
                    {t('cf.argsDriftTitle')}: {t('cf.argsDriftMissing')} {selectedDrift.missing} ·{' '}
                    {t('cf.argsDriftUnrecognized')} {selectedDrift.unrecognized}
                  </Typography.Text>
                  {!disabled && selectedFn && (
                    <Button
                      size='small'
                      type='link'
                      className='!px-1 !py-0'
                      data-testid='instance-drift-fixup'
                      onClick={fixupToSignature}
                    >
                      {t('cf.argsFixup')}
                    </Button>
                  )}
                  {fixupHint && (
                    <Typography.Text className='text-[11px] opacity-60'>
                      {t('cf.argsFixupDone', { added: fixupHint.added, removed: fixupHint.removed })}
                    </Typography.Text>
                  )}
                </div>
              )}
            </div>
          ) : (
            <Empty className='gap-2 border-0 p-6'>
              <EmptyMedia variant='icon'>
                <PlusSquareOutlined />
              </EmptyMedia>
              <EmptyTitle className='text-sm font-normal opacity-70'>{t('cf.selectInstance')}</EmptyTitle>
              {!disabled && (
                <EmptyContent>
                  <Button size='small' type='link' onClick={addInstance}>
                    + {t('cf.addInstance')}
                  </Button>
                </EmptyContent>
              )}
            </Empty>
          )}
        </div>
      </div>
      <Dialog open={runGateOpen} onOpenChange={setRunGateOpen}>
        <DialogContent data-testid='run-gate-dialog'>
          <DialogHeader>
            <DialogTitle>{t('cf.runGateTitle')}</DialogTitle>
            <DialogDescription>{t('cf.runGateHint')}</DialogDescription>
          </DialogHeader>
          <div className='flex flex-col gap-3 py-2'>
            {missingRequiredNames.map((name) => {
              const def = selectedFn?.parameters?.properties?.[name];
              const type = typeof def?.type === 'string' ? def.type : 'string';
              const value = gateValues[name];
              return (
                <div key={name} className='grid grid-cols-[140px_minmax(0,1fr)] items-center gap-2'>
                  <div className='flex min-w-0 items-center gap-1'>
                    <span className='truncate text-xs'>{name}</span>
                    <span className='text-destructive'>*</span>
                    <Tag className='shrink-0 border border-border bg-muted/40 text-[9px] uppercase opacity-60'>
                      {type}
                    </Tag>
                  </div>
                  {type === 'boolean' ? (
                    <Switch
                      checked={value === true}
                      onChange={(checked: boolean) => setGateValues((cur) => ({ ...cur, [name]: checked }))}
                      aria-label={name}
                    />
                  ) : (
                    <Input
                      data-testid={`run-gate-input-${name}`}
                      type={type === 'number' ? 'number' : 'text'}
                      value={value === undefined || value === null ? '' : String(value)}
                      onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                        const raw = e.target.value;
                        const parsed = type === 'number' ? (raw === '' ? undefined : Number(raw)) : raw;
                        setGateValues((cur) => ({ ...cur, [name]: parsed }));
                      }}
                      aria-label={name}
                    />
                  )}
                  {referenceChips.length > 0 && (
                    <div className='col-span-2 flex flex-wrap gap-1'>
                      {referenceChips.slice(0, 6).map((chip) => (
                        <button
                          key={chip.ref}
                          type='button'
                          className='cursor-pointer rounded-sm border border-border bg-muted/40 px-1.5 py-0.5 font-mono text-[10px] hover:bg-muted/80'
                          onClick={() =>
                            setGateValues((cur) => ({ ...cur, [name]: { mode: 'expression', value: chip.ref } }))
                          }
                        >
                          {chip.ref}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
          <DialogFooter>
            <Button size='small' onClick={() => setRunGateOpen(false)}>
              {t('cf.runGateCancel')}
            </Button>
            <Button size='small' type='primary' data-testid='run-gate-confirm' onClick={confirmRunGate}>
              {t('cf.runGateConfirm')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
};
