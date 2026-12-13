import { type VariableType } from '@gorules/zen-engine-wasm';
import type { NodeProps } from '@xyflow/react';
import type React from 'react';

import type { DecisionNode } from '../../dg-types';
import type { DecisionNodeProps } from '../decision-node';

export enum NodeKind {
  Input = 'inputNode',
  Output = 'outputNode',
  DecisionTable = 'decisionTableNode',
  Function = 'functionNode',
  Expression = 'expressionNode',
  Switch = 'switchNode',
}

export type MinimalNodeProps = Pick<NodeProps, 'id' | 'selected'> & { data: any };
export type MinimalNodeSpecification = Pick<
  NodeSpecification,
  'color' | 'icon' | 'displayName' | 'displayNameKey' | 'documentationUrl' | 'helper' | 'renderSettings'
>;

export type Translate = (key: string) => string;

type GenerateNodeParams = {
  index: number;
  /** 落图缺省实例名 i18n 化（verdict 实测：zh 界面缺省名与中文徽标混排）——调用方传入，缺省回落旧字面 */
  translate?: Translate;
};

export type InferTypeData<T> = {
  input: VariableType;
  content: T;
};

export type NodeSpecification<T = any> = {
  icon?: React.ReactNode;
  type: string;
  color?: DecisionNodeProps['color'];
  group?: string;
  displayName: string | React.ReactNode;
  /** 内置节点汉化（verdict 终审定稿）：displayName 的 i18n 键——命中则取代 displayName 展示 */
  displayNameKey?: string;
  documentationUrl?: string;
  shortDescription?: string;
  /** shortDescription 的 i18n 键——命中则取代 shortDescription 展示 */
  descriptionKey?: string;
  /** L6（ADR-008）：面板搜索附加关键词——如 schema 容器节点的内部工具名（命中时高亮词条） */
  searchKeywords?: string[];
  /** ADR-009：pack 元数据（目录 origin 徽标/版本/许可），schema 端点与文件协议透传 */
  meta?: { origin: 'reference' | 'extension' | 'industry'; version: string; license?: 'oss' | 'proprietary' };
  helper?: string | React.ReactNode;
  renderTab?: (props: {
    id: string;
    user?: string;
    customFunctions?: any;
    /** ADR-017 §2 M3：编辑器禁用态（与内建 tab 同源），面板应据此切只读 */
    disabled?: boolean;
    /** ADR-017 §2 M3：节点只读快照（id/name/kind/config），供面板免 hook 取值 */
    node?: { id: string; name?: string; kind?: string; config?: unknown };
  }) => React.ReactNode;
  getDiffContent?: (current: T, previous: T) => T;
  generateNode: (params: GenerateNodeParams) => Omit<DecisionNode<T>, 'position' | 'id' | 'type'>;
  renderNode: React.FC<MinimalNodeProps & { specification: MinimalNodeSpecification }>;
  renderSettings?: React.FC<{ id: string }>;
  inferTypes?: {
    needsUpdate: (content: T, prevContent: T) => boolean;
    determineOutputType: (state: InferTypeData<T>) => VariableType;
  };

  onNodeAdd?: (node: DecisionNode<T>) => Promise<DecisionNode<T>>;
};

/** 内置节点名解析：displayNameKey 命中走词典，否则回落静态 displayName（一处键三处生效——组件面板卡/画布节点卡/配置面板标题共用） */
export const resolveSpecificationDisplayName = (
  specification: Pick<NodeSpecification, 'displayName' | 'displayNameKey'>,
  t: Translate,
): string => (specification.displayNameKey ? t(specification.displayNameKey) : String(specification.displayName));

/** 内置节点短描述解析：descriptionKey 命中走词典，否则回落静态 shortDescription */
export const resolveSpecificationShortDescription = (
  specification: Pick<NodeSpecification, 'shortDescription' | 'descriptionKey'>,
  t: Translate,
): string | undefined =>
  specification.descriptionKey ? t(specification.descriptionKey) : specification.shortDescription;
