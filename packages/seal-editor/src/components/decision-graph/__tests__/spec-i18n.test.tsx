// @vitest-environment jsdom
import { render, screen } from '@testing-library/react';
import React from 'react';
import { describe, expect, it, vi } from 'vitest';

import { I18nProvider } from '../../../theming/i18n';
import { DecisionGraphProvider } from '../context/dg-store.context';
import { GraphComponents } from '../graph/graph-components';
import {
  resolveSpecificationDisplayName,
  resolveSpecificationShortDescription,
} from '../nodes/specifications/specification-types';

/**
 * 内置节点汉化（verdict 终审定稿·2026-12-14）：resolver 单测 + zh 渲染断言 + en 回归锚。
 * 一处键三处生效（组件面板卡/画布节点卡/配置面板标题）——面板卡渲染路径在此覆盖，
 * 画布卡/配置标题走同一 resolver（graph-node.tsx / node-inspector.tsx）。
 */

const spec = {
  displayName: 'Request',
  displayNameKey: 'dg.node.request.name',
  shortDescription: 'Provides input context',
  descriptionKey: 'dg.node.request.desc',
};

describe('spec i18n resolver', () => {
  it('displayNameKey 命中走词典，未命中回落静态 displayName', () => {
    const t = vi.fn((key: string) => (key === 'dg.node.request.name' ? '输入' : key));
    expect(resolveSpecificationDisplayName(spec, t)).toBe('输入');
    expect(t).toHaveBeenCalledWith('dg.node.request.name');
    expect(resolveSpecificationDisplayName({ displayName: 'Request' }, t)).toBe('Request');
  });

  it('descriptionKey 命中走词典，未命中回落静态 shortDescription', () => {
    const t = vi.fn((key: string) => (key === 'dg.node.request.desc' ? '提供输入上下文' : key));
    expect(resolveSpecificationShortDescription(spec, t)).toBe('提供输入上下文');
    expect(resolveSpecificationShortDescription({ shortDescription: 'Provides input context' }, t)).toBe(
      'Provides input context',
    );
  });
});

const renderPanelWithLocale = (locale?: string) =>
  render(
    <DecisionGraphProvider>
      {locale ? (
        <I18nProvider locale={locale}>
          <GraphComponents />
        </I18nProvider>
      ) : (
        <GraphComponents />
      )}
    </DecisionGraphProvider>,
  );

describe('内置节点汉化（审定译文渲染）', () => {
  it('locale=zh-CN：核心六节点 name+desc 渲染审定译文', () => {
    renderPanelWithLocale('zh-CN');
    for (const name of ['输入节点', '输出节点', '决策表', '表达式', '函数', '条件分支']) {
      expect(screen.getByText(name)).toBeInTheDocument();
    }
    for (const desc of ['提供输入上下文', '输出结果', '规则表格', '字段映射', 'JavaScript 函数', '按条件路由']) {
      expect(screen.getByText(desc)).toBeInTheDocument();
    }
    expect(screen.getByPlaceholderText('搜索组件...')).toBeInTheDocument();
  });

  it('en 缺省：英文原文不变（回归锚）', () => {
    renderPanelWithLocale();
    for (const name of ['Request', 'Response', 'Decision table', 'Expression', 'Function', 'Switch']) {
      expect(screen.getByText(name)).toBeInTheDocument();
    }
    expect(screen.getByPlaceholderText('Search components...')).toBeInTheDocument();
  });
});
