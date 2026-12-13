import { describe, expect, it } from 'vitest';

import { computeHelperLines } from '../helper-lines';

const box = (x: number, y: number, w = 100, h = 60) => ({ position: { x, y }, measured: { width: w, height: h } });

describe('computeHelperLines（批 6 #2 拖动对齐参考线）', () => {
  it('左缘阈值内吸附：返回竖线位与 snapX', () => {
    const line = computeHelperLines(box(203, 0), [box(200, 100)]);
    expect(line.vertical).toBe(200);
    expect(line.snapX).toBe(200);
    expect(line.horizontal).toBeUndefined();
  });

  it('水平中心对齐：竖线落在目标中心，snapX 修正节点位置', () => {
    // moving 宽 100 中心 242 vs other 宽 80 中心 240（左缘差 8/右缘差 12 超阈）→ 唯一命中中心
    const centered = computeHelperLines(box(192, 0), [box(200, 100, 80, 100)]);
    expect(centered.vertical).toBe(240);
    expect(centered.snapX).toBe(190);
  });

  it('右缘对齐：snapX 补偿宽度差', () => {
    // moving 宽 60 右缘 304，other 宽 100 右缘 300 → 左缘/中心差超阈值，唯一命中右缘
    const line = computeHelperLines(box(244, 0, 60), [box(200, 0)]);
    expect(line.vertical).toBe(300);
    expect(line.snapX).toBe(240);
  });

  it('上缘对齐 → horizontal + snapY', () => {
    const line = computeHelperLines(box(0, 98), [box(200, 100)]);
    expect(line.horizontal).toBe(100);
    expect(line.snapY).toBe(100);
  });

  it('下缘对齐：snapY 补偿高度差', () => {
    // moving 高 40 下缘 164，other 高 60 下缘 160 → 上缘/中心差超阈值，唯一命中下缘
    const line = computeHelperLines(box(0, 124, 100, 40), [box(200, 100)]);
    expect(line.horizontal).toBe(160);
    expect(line.snapY).toBe(120);
  });

  it('阈值外不吸附', () => {
    const line = computeHelperLines(box(210, 0), [box(200, 100)]);
    expect(line.vertical).toBeUndefined();
    expect(line.snapX).toBeUndefined();
    expect(line.horizontal).toBeUndefined();
  });

  it('多个候选取最近者', () => {
    // 距 otherA 左缘 3px、otherB 左缘 2px → 取 B 的线位
    const line = computeHelperLines(box(202, 0), [box(199, 0), box(200, 200)]);
    expect(line.vertical).toBe(200);
    expect(line.snapX).toBe(200);
  });

  it('无尺寸（未渲染）的目标节点跳过', () => {
    const line = computeHelperLines(box(202, 0), [{ position: { x: 200, y: 100 } }]);
    expect(line.vertical).toBeUndefined();
  });

  it('横竖两轴可同时吸附', () => {
    const line = computeHelperLines(box(202, 98), [box(200, 100)]);
    expect(line.vertical).toBe(200);
    expect(line.horizontal).toBe(100);
    expect(line.snapX).toBe(200);
    expect(line.snapY).toBe(100);
  });
});
