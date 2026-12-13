import type { ReactFlowInstance, XYPosition } from '@xyflow/react';
import type { MutableRefObject } from 'react';
import { toast } from 'sonner';
import { P, match } from 'ts-pattern';

import { nodeSchema } from '../../../helpers/schema';
import { useT } from '../../../theming/i18n';
import type { DecisionGraphStoreType } from '../context/dg-store.context';
import type { DecisionNode } from '../dg-types';
import type { CustomNodeSpecification } from '../nodes/custom-node';
import { resolveCustomNode } from '../nodes/resolve-custom-node';
import type { NodeSpecification } from '../nodes/specifications/specification-types';
import { nodeSpecification } from '../nodes/specifications/specifications';

/**
 * Node-creation pipeline shared by palette drops and programmatic adds:
 * resolve the specification, generate the node, run optional onNodeAdd,
 * validate against the schema and commit to the store.
 */
export const useNodeAdd = ({
  reactFlowWrapper,
  reactFlowInstance,
  customNodes,
  components,
  addNodes,
}: {
  reactFlowWrapper: MutableRefObject<HTMLDivElement | null>;
  reactFlowInstance: MutableRefObject<ReactFlowInstance | null>;
  customNodes: CustomNodeSpecification<object, any>[];
  components: NodeSpecification[];
  addNodes: DecisionGraphStoreType['actions']['addNodes'];
}) => {
  const t = useT();
  const addNodeInner = async (type: string, position?: XYPosition, component?: string) => {
    if (!reactFlowWrapper.current || !reactFlowInstance.current) {
      return;
    }

    if (!position) {
      const rect = reactFlowWrapper.current.getBoundingClientRect();
      const rectCenter = {
        x: rect.left + rect.width / 2,
        y: rect.top + rect.height / 2,
      };

      position = reactFlowInstance.current.screenToFlowPosition(rectCenter);
    }

    const customSpecification = match(type)
      .with('customNode', () => resolveCustomNode(customNodes, { kind: component, type }))
      .otherwise(() => {
        const allSpecifications = [...Object.values(nodeSpecification), ...components];
        return allSpecifications.find((s) => s.type === type);
      });
    if (!customSpecification) {
      toast.error(`Unknown node type ${type} - ${component}.`);
      return;
    }

    let newNode: DecisionNode | null = match(customSpecification)
      .with({ kind: P.string }, (specification) => {
        const existingCount =
          (reactFlowInstance.current?.getNodes() || []).filter((n) => n.data?.kind === specification.kind).length + 1;

        // custom 节点缺省名=kind 用户数据，不走 i18n
        const partialNode = specification.generateNode({ index: existingCount });
        return {
          id: crypto.randomUUID(),
          type: 'customNode',
          name: partialNode.name,
          position: position as XYPosition,
          content: {
            kind: specification.kind,
            config: partialNode?.config,
          },
        } satisfies DecisionNode;
      })
      .with({ type: P.string }, (specification) => {
        const existingCount =
          (reactFlowInstance.current?.getNodes() || []).filter((n) => n.type === specification.type).length + 1;
        const partialNode = specification.generateNode({ index: existingCount, translate: t });

        return {
          id: crypto.randomUUID(),
          type: specification.type,
          position: position as XYPosition,
          ...partialNode,
        } satisfies DecisionNode;
      })
      .otherwise(() => null);
    if (!newNode) {
      toast.error(`Unknown node type ${type} - ${component}.`);
      return;
    }

    // 落图缺省名去重（verdict 实测：多 outputNode 落图缺省名全部相同无法区分）：
    // 与画布现有实例名撞车时回填最小未占用序号（输出节点 / 输出节点 2 / 输出节点 3…）。
    // 序号是一次性落图行为——作者重命名与删除不做联动维护（名字是纯展示标签）。
    const existingNames = new Set(
      (reactFlowInstance.current?.getNodes() || [])
        .map((n) => (n as { name?: string }).name)
        .filter((n): n is string => Boolean(n)),
    );
    if (newNode.name && existingNames.has(newNode.name)) {
      let seq = 2;
      while (existingNames.has(`${newNode.name} ${seq}`)) {
        seq += 1;
      }
      newNode = { ...newNode, name: `${newNode.name} ${seq}` };
    }

    if (customSpecification.onNodeAdd) {
      try {
        newNode = await customSpecification.onNodeAdd(newNode);
      } catch {
        return;
      }
    }

    const parsed = nodeSchema.safeParse(newNode);
    if (parsed.success) {
      // B2 拖线释放建节点需要新建节点的 id（连线回源句柄）——返回已入库节点
      const added = nodeSchema.parse(newNode);
      addNodes([added]);
      return added;
    }
    toast.error(parsed.error?.message);
  };

  return addNodeInner;
};
