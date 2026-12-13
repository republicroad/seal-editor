/**
 * 批 6 #2（业界 smart guides 形态参照）：拖动对齐参考线。
 * movingNode 与其余节点边界做 8 向对齐（左/水平中/右 × 上/垂直中/下），
 * 阈值内返回线位（flow 坐标）与吸附修正。纯函数，graph.tsx 拖动路由与单测共用。
 * 尺寸来源 xyflow v12 运行时 measured（未渲染过的节点跳过）。
 */
export interface HelperLineResult {
  /** 竖线 x（flow 坐标） */
  vertical?: number;
  /** 横线 y（flow 坐标） */
  horizontal?: number;
  /** 吸附后节点 x */
  snapX?: number;
  /** 吸附后节点 y */
  snapY?: number;
}

export interface GuideBox {
  position: { x: number; y: number };
  measured?: { width?: number; height?: number };
}

const DEFAULT_THRESHOLD = 5;

export function computeHelperLines(
  moving: GuideBox,
  others: GuideBox[],
  threshold = DEFAULT_THRESHOLD,
): HelperLineResult {
  const mw = moving.measured?.width ?? 0;
  const mh = moving.measured?.height ?? 0;
  const best: HelperLineResult = {};
  let bestDx = Infinity;
  let bestDy = Infinity;

  for (const other of others) {
    const ow = other.measured?.width ?? 0;
    const oh = other.measured?.height ?? 0;
    if (!ow || !oh) continue;

    // 垂直对齐候选：左缘 / 水平中心 / 右缘 → x 线
    const vCandidates: Array<[number, number]> = [
      [moving.position.x, other.position.x],
      [moving.position.x + mw / 2, other.position.x + ow / 2],
      [moving.position.x + mw, other.position.x + ow],
    ];
    for (const [a, b] of vCandidates) {
      const d = Math.abs(a - b);
      if (d < bestDx && d <= threshold) {
        bestDx = d;
        best.vertical = b;
        best.snapX = b - (a - moving.position.x);
      }
    }

    // 水平对齐候选：上缘 / 垂直中心 / 下缘 → y 线
    const hCandidates: Array<[number, number]> = [
      [moving.position.y, other.position.y],
      [moving.position.y + mh / 2, other.position.y + oh / 2],
      [moving.position.y + mh, other.position.y + oh],
    ];
    for (const [a, b] of hCandidates) {
      const d = Math.abs(a - b);
      if (d < bestDy && d <= threshold) {
        bestDy = d;
        best.horizontal = b;
        best.snapY = b - (a - moving.position.y);
      }
    }
  }

  return best;
}
