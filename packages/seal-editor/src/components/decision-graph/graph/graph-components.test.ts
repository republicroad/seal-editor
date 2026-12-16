import { describe, expect, test } from 'vitest';

import type { NodeSpecification } from '../nodes/specifications/specification-types';
import { fuzzySubsequence, matchComponent } from './component-search';

const spec = (overrides: Partial<NodeSpecification> = {}): NodeSpecification =>
  ({
    type: 'customNode',
    displayName: 'validate-cn 函数集合',
    shortDescription: '函数集合(4)',
    group: '自定义函数',
    generateNode: () => ({ name: 'n' }),
    renderNode: () => null,
    ...overrides,
  }) as NodeSpecification;

describe('matchComponent (L6 面板搜索索引)', () => {
  test('empty or blank query -> null (no filtering semantics here, just no match data)', () => {
    expect(matchComponent(spec(), '')).toBeNull();
    expect(matchComponent(spec(), '   ')).toBeNull();
  });

  test('own fields still match: type / displayName / shortDescription / group -> [] (no highlight)', () => {
    expect(matchComponent(spec(), 'customnode')).toEqual([]);
    expect(matchComponent(spec(), '函数集合')).toEqual([]);
    expect(matchComponent(spec(), '自定义')).toEqual([]);
  });

  test('匹配面三路（批 8 · verdict 需求）：原始 name + tools[].name 命中', () => {
    const el = spec({
      displayName: '回看窗口',
      shortDescription: '函数集合(2)',
      name: 'lookback',
      tools: [{ name: 'bidegree' }, { name: 'scoreboard' }],
    } as Partial<NodeSpecification>);
    // 原始 name 命中（domain-neutral 改名后旧名兜底）
    expect(matchComponent(el, 'lookback')).toEqual([]);
    // tools[].name 命中 -> 返回工具名词条（卡面高亮）
    expect(matchComponent(el, 'bidegree')).toEqual(['bidegree']);
    expect(matchComponent(el, 'scoreboard')).toEqual(['scoreboard']);
    // 本地化 title 命中不变
    expect(matchComponent(el, '回看窗口')).toEqual([]);
    // 未传 tools 的内置规格不受影响
    expect(matchComponent(spec({ displayName: '决策表' }), '决策表')).toEqual([]);
  });

  test('本地化名匹配（批 8 · verdict 实测）：zh 名/描述经 localized 参数命中 -> []', () => {
    const el = spec({ displayName: 'Decision table', shortDescription: 'Rules spreadsheet' });
    expect(matchComponent(el, '决策表', { name: '决策表', description: '规则表格' })).toEqual([]);
    expect(matchComponent(el, '规则表格', { name: '决策表', description: '规则表格' })).toEqual([]);
    // 未传 localized 时英文词面仍命中（en 回归锚）
    expect(matchComponent(el, 'decision table')).toEqual([]);
    // localized 与 query 无关时不误命中
    expect(matchComponent(el, '决策表', { name: '表达式', description: '字段映射' })).toBeNull();
  });

  test('internal tool name hits via searchKeywords -> matched keyword terms', () => {
    const el = spec({ searchKeywords: ['id_card', '身份证实名认证', 'id_card_validity'] });
    expect(matchComponent(el, 'id_card')).toEqual(['id_card', 'id_card_validity']);
  });

  test('tool title matches case-insensitively', () => {
    const el = spec({ searchKeywords: ['BankCard Verify'] });
    expect(matchComponent(el, 'bankcard')).toEqual(['BankCard Verify']);
  });

  test('no hit anywhere -> null', () => {
    const el = spec({ searchKeywords: ['id_card'] });
    expect(matchComponent(el, 'phone')).toBeNull();
  });

  test('own-field match takes precedence (returns [] even when keywords also hit)', () => {
    const el = spec({ displayName: 'crypto 函数集合', searchKeywords: ['crypto_hash'] });
    expect(matchComponent(el, 'crypto')).toEqual([]);
  });
});

describe('fuzzySubsequence（A2 ⌘K 缩写检索）', () => {
  test('子序列命中：cw 命中 Cart Weight', () => {
    expect(fuzzySubsequence('Cart Weight', 'cw')).toBe(true);
    expect(fuzzySubsequence('Decision table', 'dtab')).toBe(true);
  });

  test('乱序不命中；空 query 恒 false', () => {
    expect(fuzzySubsequence('Cart Weight', 'wc')).toBe(false);
    expect(fuzzySubsequence('Cart Weight', '')).toBe(false);
    expect(fuzzySubsequence('Cart Weight', '   ')).toBe(false);
  });

  test('大小写不敏感', () => {
    expect(fuzzySubsequence('Run simulation', 'RUNSIM')).toBe(true);
  });
});
