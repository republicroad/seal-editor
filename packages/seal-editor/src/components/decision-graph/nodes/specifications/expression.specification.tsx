import { ArrowRightOutlined, SyncOutlined } from '#icons';
import { VariableType } from '@gorules/zen-engine-wasm';
import equal from 'fast-deep-equal/es6/react';
import { produce } from 'immer';
import _ from 'lodash';
import { HashIcon } from 'lucide-react';
import React, { useMemo } from 'react';
import type { z } from 'zod';

import { useNodeType } from '../../../../helpers/node-type';
import type { expressionNodeSchema } from '../../../../helpers/schema';
import { useT } from '../../../../theming/i18n';
import { Button, Form } from '../../../primitives';
import { DiffInput, DiffRadio, DiffSwitch } from '../../../shared';
import { DiffCodeEditor } from '../../../shared/diff-ce';
import { useDecisionGraphActions, useDecisionGraphState, useNodeDiff } from '../../context/dg-store.context';
import { type Diff, type DiffMetadata } from '../../dg-types';
import { compareAndUnifyLists, compareStringFields } from '../../diff/comparison';
import { TabExpression } from '../../graph/tab-expression';
import { GraphNode } from '../graph-node';
import type { NodeDecisionTableData } from './decision-table.specification';
import { SettingsFrame, settingsCodeEditorStyle } from './settings-frame';
import type { NodeSpecification } from './specification-types';
import { NodeKind } from './specification-types';

export type Expression = {
  id: string;
  key?: string;
  value?: string;
};

type InferredContent = z.infer<typeof expressionNodeSchema>['content'];

export type NodeExpressionData = Omit<InferredContent, 'expressions'> &
  Diff & {
    expressions: (InferredContent['expressions'][0] & Diff)[];
  };

export const expressionSpecification: NodeSpecification<NodeExpressionData> = {
  type: NodeKind.Expression,
  icon: <HashIcon size='1em' />,
  displayName: 'Expression',
  displayNameKey: 'dg.node.expression.name',
  documentationUrl: 'https://gorules.io/docs/user-manual/decision-modeling/decisions/expression',
  shortDescription: 'Mapping utility',
  descriptionKey: 'dg.node.expression.desc',
  renderTab: ({ id }) => <TabExpression id={id} />,
  getDiffContent: (current, previous) => {
    const newContent = produce(current, (draft) => {
      const fields: DiffMetadata['fields'] = {};

      if ((current.executionMode || false) !== (previous.executionMode || false)) {
        _.set(fields, 'executionMode', {
          status: 'modified',
          previousValue: previous.executionMode,
        });
      }

      if (!compareStringFields(current.inputField, previous.inputField)) {
        _.set(fields, 'inputField', {
          status: 'modified',
          previousValue: previous.inputField,
        });
      }

      if (!compareStringFields(current.outputPath, previous.outputPath)) {
        _.set(fields, 'outputPath', {
          status: 'modified',
          previousValue: previous.outputPath,
        });
      }

      if ((current.passThrough || false) !== (previous.passThrough || false)) {
        _.set(fields, 'passThrough', {
          status: 'modified',
          previousValue: previous.passThrough,
        });
      }

      const expressions = compareAndUnifyLists(current?.expressions || [], previous?.expressions || [], {
        compareFields: (current, previous) => {
          const hasKeyChange = !compareStringFields(current.key, previous.key);
          const hasValueChange = !compareStringFields(current.value, previous.value);

          return {
            hasChanges: hasKeyChange || hasValueChange,
            fields: {
              ...(hasKeyChange && {
                key: {
                  status: 'modified',
                  previousValue: previous.key,
                },
              }),
              ...(hasValueChange && {
                value: {
                  status: 'modified',
                  previousValue: previous.value,
                },
              }),
            },
          };
        },
      });

      draft.expressions = expressions;

      if (
        expressions.find(
          (expr) =>
            expr?._diff?.status === 'modified' || expr?._diff?.status === 'added' || expr?._diff?.status === 'removed',
        )
      ) {
        _.set(fields, 'expressions', {
          status: 'modified',
        });
      }

      if (Object.keys(fields).length > 0) {
        draft._diff = {
          status: 'modified',
          fields,
        };
      }

      return draft;
    });
    return newContent;
  },
  inferTypes: {
    needsUpdate: (content, prevContent) => !equal(content, prevContent),
    determineOutputType: ({ input, content }) => {
      let nodeInput = input.clone();
      let determinedType = VariableType.fromJson({ Object: {} });
      if (content.inputField) {
        nodeInput = input.calculateType(content.inputField);
      }

      if (content.executionMode === 'loop') {
        nodeInput = nodeInput.arrayItem();
      }

      (content.expressions || []).forEach((expression) => {
        if (!expression.key || !expression.value) {
          return;
        }

        const calculatedType = nodeInput.calculateType(expression.value);

        nodeInput.set(`$.${expression.key}`, calculatedType);
        determinedType.set(expression.key, calculatedType);
      });

      if (content.executionMode === 'loop') {
        determinedType = determinedType.toArray();
      }

      if (content.outputPath) {
        const newType = VariableType.fromJson({ Object: {} });
        newType.set(content.outputPath, determinedType);
        determinedType = newType;
      }

      if (content.passThrough) {
        determinedType = input.merge(determinedType);
      }

      return determinedType;
    },
  },
  generateNode: ({ index, translate }) => ({
    name: translate?.('dg.node.expression.name') ?? `expression${index}`,
    content: {
      inputField: null,
      outputPath: null,
      expressions: [],
      passThrough: true,
      executionMode: 'single',
    },
  }),
  renderNode: ({ id, data, selected, specification }) => {
    const t = useT();
    const graphActions = useDecisionGraphActions();
    const { passThrough, executionMode } = useDecisionGraphState(({ decisionGraph }) => {
      const content = (decisionGraph?.nodes ?? []).find((node) => node.id === id)?.content as NodeExpressionData;
      return {
        passThrough: content?.passThrough || false,
        executionMode: content?.executionMode,
      };
    });

    // 批 4：节点卡行级 diff 徽标（+新增 ~修改 -删除 计数；diffBaseline 模式下 content._diff 由 getDiffContent 出）
    const { contentDiff } = useNodeDiff(id);
    const rulesDiff = contentDiff?.rules as Array<{ _diff?: { status?: string } }> | undefined;
    const diffCounts = useMemo(() => {
      const counts = { added: 0, modified: 0, removed: 0 };
      for (const rule of rulesDiff ?? []) {
        const status = rule?._diff?.status;
        if (status === 'added') counts.added += 1;
        else if (status === 'modified') counts.modified += 1;
        else if (status === 'removed') counts.removed += 1;
      }
      return counts;
    }, [rulesDiff]);
    const hasDiff = diffCounts.added > 0 || diffCounts.modified > 0 || diffCounts.removed > 0;
    const diffBadge = hasDiff ? (
      <span
        data-testid='node-diff-badge'
        className='rounded bg-muted/70 px-1 font-mono text-[10px]'
        title={`+${diffCounts.added} ~${diffCounts.modified} -${diffCounts.removed}`}
      >
        <span className='text-success/80'>+{diffCounts.added}</span>{' '}
        <span className='text-warning/80'>~{diffCounts.modified}</span>{' '}
        <span className='text-destructive/80'>-{diffCounts.removed}</span>
      </span>
    ) : null;

    return (
      <GraphNode
        id={id}
        specification={specification}
        name={data.name}
        isSelected={selected}
        actions={[
          <Button key='edit-table' type='text' onClick={() => graphActions.openTab(id)}>
            {t('spec.expression.edit')}
          </Button>,
        ]}
        helper={[executionMode === 'loop' && <SyncOutlined />, passThrough && <ArrowRightOutlined />, diffBadge]}
      />
    );
  },
  renderSettings: ({ id }) => {
    const t = useT();
    const graphActions = useDecisionGraphActions();
    const inputType = useNodeType(id);
    const { contentDiff } = useNodeDiff(id);
    const { fields, disabled } = useDecisionGraphState(({ decisionGraph, disabled }) => {
      const content = (decisionGraph?.nodes ?? []).find((node) => node.id === id)?.content as NodeDecisionTableData;
      return {
        disabled,
        fields: {
          passThrough: content?.passThrough || false,
          inputField: content?.inputField,
          outputPath: content?.outputPath,
          executionMode: content?.executionMode || 'single',
        },
      };
    });

    const updateNode = (data: Partial<NodeExpressionData>) => {
      graphActions.updateNode(id, (draft) => {
        Object.assign(draft.content, data);
        return draft;
      });
    };

    return (
      <SettingsFrame title={t('spec.expression.title')}>
        <Form.Item label={t('spec.common.passthrough')}>
          <DiffSwitch
            disabled={disabled}
            size={'small'}
            displayDiff={contentDiff?.fields?.passThrough?.status === 'modified'}
            checked={fields?.passThrough}
            previousChecked={contentDiff?.fields?.passThrough?.previousValue}
            onChange={(e) => updateNode({ passThrough: e })}
          />
        </Form.Item>
        <Form.Item label={t('spec.common.inputField')}>
          <DiffCodeEditor
            variableType={inputType}
            disabled={disabled}
            displayDiff={contentDiff?.fields?.inputField?.status === 'modified'}
            previousValue={contentDiff?.fields?.inputField?.previousValue}
            style={settingsCodeEditorStyle}
            expectedVariableType={fields?.executionMode === 'loop' ? { Array: 'Any' } : undefined}
            maxRows={4}
            value={fields?.inputField ?? ''}
            onChange={(val) => {
              updateNode({ inputField: val?.trim() || null });
            }}
          />
        </Form.Item>
        <Form.Item label={t('spec.common.outputPath')}>
          <DiffInput
            size={'small'}
            readOnly={disabled}
            displayDiff={contentDiff?.fields?.outputPath?.status === 'modified'}
            previousValue={contentDiff?.fields?.outputPath?.previousValue}
            value={fields?.outputPath ?? ''}
            onChange={(e) => updateNode({ outputPath: e?.target?.value?.trim() || null })}
          />
        </Form.Item>
        <Form.Item label={t('spec.common.executionMode')}>
          <DiffRadio
            size={'small'}
            disabled={disabled}
            displayDiff={contentDiff?.fields?.executionMode?.status === 'modified'}
            previousValue={contentDiff?.fields?.executionMode?.previousValue}
            value={fields?.executionMode}
            onChange={(e) => updateNode({ executionMode: e?.target?.value as 'loop' | 'single' })}
            options={[
              {
                value: 'single',
                label: t('spec.common.single'),
              },
              {
                value: 'loop',
                label: t('spec.common.loop'),
              },
            ]}
          />
        </Form.Item>
      </SettingsFrame>
    );
  },
};
