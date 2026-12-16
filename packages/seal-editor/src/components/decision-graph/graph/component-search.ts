import type { NodeSpecification } from '../nodes/specifications/specification-types';

/**
 * L6（ADR-008）面板搜索索引：规范字段（type/displayName/shortDescription/group）之外，
 * 纳入 spec.searchKeywords（schema 容器节点的内部工具名等）与本地化名/描述（verdict
 * 生产实测：zh 界面输入审定中文名搜不到节点——匹配面=渲染词面，词面含译文则搜索随行）。
 * 返回值：null = 未命中或空 query；[] = 仅规范字段命中（无需高亮）；
 * 非空 = 经内部关键词命中，词条用于卡片高亮展示。
 *
 * 纯模块（不拉组件/WASM 依赖链），供 graph-components 与单测共用。
 */
export const matchComponent = (
  el: NodeSpecification,
  rawQuery: string,
  localized?: { name?: string; description?: string },
): string[] | null => {
  const query = rawQuery.trim().toLowerCase();
  if (!query) {
    return null;
  }

  // P1（verdict 需求）：匹配面三路——本地化词面 + 原始 name + tools[].name。
  // 节点名是程序化引用锚（zen $ 语义），开发者按 tool name / 英文名检索是合理
  // 路径（API 参数即工具名）；卡名 domain-neutral 改名后旧名认知靠英文匹配兜底。
  const customFields = el as { name?: string; tools?: Array<{ name?: string }> };
  const ownHit = [
    el.type,
    el.displayName,
    localized?.name,
    localized?.description,
    el.shortDescription,
    el.group,
    customFields.name,
  ]
    .filter(Boolean)
    .some((field) => String(field).toLowerCase().includes(query));
  if (ownHit) {
    return [];
  }

  const toolHits = (customFields.tools ?? [])
    .map((tool) => tool?.name)
    .filter((name): name is string => typeof name === 'string' && name.toLowerCase().includes(query));
  if (toolHits.length > 0) {
    return toolHits;
  }

  const keywordHits = (el.searchKeywords ?? []).filter((keyword) => keyword.toLowerCase().includes(query));
  return keywordHits.length > 0 ? keywordHits : null;
};

/**
 * A2 ⌘K 补完：子序列匹配——「cw」命中 Cart Weight（包含匹配放行直含，
 * 子序列兜底缩写检索）。query 空串恒 false（调用方以空 query 直通全量）。
 */
export const fuzzySubsequence = (text: string, rawQuery: string): boolean => {
  const q = rawQuery.toLowerCase().trim();
  if (!q) {
    return false;
  }
  let i = 0;
  for (const ch of text.toLowerCase()) {
    if (ch === q[i]) {
      i += 1;
      if (i === q.length) {
        return true;
      }
    }
  }
  return false;
};
