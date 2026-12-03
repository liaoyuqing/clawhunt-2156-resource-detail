import { describe, it, expect } from "vitest";
import {
  measureWrappedLines,
  resolveDescriptionView,
  decideOverflow,
  decideOverflowByHeight,
  DESCRIPTION_COLLAPSE_LINES,
} from "../miniprogram/logic/description";

describe("描述折叠阈值 10 行", () => {
  it("阈值常量为 10", () => {
    expect(DESCRIPTION_COLLAPSE_LINES).toBe(10);
  });

  // ---- fallback 估算语义（测量不可用时）----
  it("fallback 估算：恰好 10 行不折叠", () => {
    const line = "内容内容"; // 每行 4 个中文=8 宽度单位
    const text = Array.from({ length: 10 }).map(() => line).join("\n");
    expect(measureWrappedLines(text, 8)).toBe(10);
    const view = resolveDescriptionView(null, text, false, { widthUnits: 8, threshold: 10 });
    expect(view.source).toBe("estimated");
    expect(view.totalLines).toBe(10);
    expect(view.overflows).toBe(false);
    expect(view.showToggle).toBe(false);
  });

  it("fallback 估算：11 行触发折叠并显示展开", () => {
    const line = "内容内容";
    const text = Array.from({ length: 11 }).map(() => line).join("\n");
    expect(measureWrappedLines(text, 8)).toBe(11);
    const view = resolveDescriptionView(null, text, false, { widthUnits: 8, threshold: 10 });
    expect(view.overflows).toBe(true);
    expect(view.showToggle).toBe(true);
    expect(view.expanded).toBe(false);
  });

  it("fallback 估算：展开后 expanded=true", () => {
    const line = "内容内容";
    const text = Array.from({ length: 11 }).map(() => line).join("\n");
    const view = resolveDescriptionView(null, text, true, { widthUnits: 8, threshold: 10 });
    expect(view.expanded).toBe(true);
  });

  it("fallback 估算：自动换行同样计入行数", () => {
    const text = "一二三四五六七八九十"; // 20 宽度单位 / 8 => 3 行
    expect(measureWrappedLines(text, 8)).toBe(3);
  });

  it("fallback 估算：保留换行，空行也计入", () => {
    expect(measureWrappedLines("a\n\nb", 8)).toBe(3);
  });

  it("fallback 估算：短描述不折叠", () => {
    const view = resolveDescriptionView(null, "一句话说明", false, { widthUnits: 40, threshold: 10 });
    expect(view.overflows).toBe(false);
    expect(view.showToggle).toBe(false);
  });

  it("真实测量优先于估算：source=measured", () => {
    const view = resolveDescriptionView(16, "任意文本", false, { threshold: 10 });
    expect(view.source).toBe("measured");
    expect(view.totalLines).toBe(16);
    expect(view.overflows).toBe(true);
  });

  // ---- 主判定：由测得的显示行数判定 ----
  it("decideOverflow：10 行不折叠，11 行折叠（阈值 10）", () => {
    expect(decideOverflow(10)).toBe(false);
    expect(decideOverflow(11)).toBe(true);
  });

  it("decideOverflow：正好阈值不超，阈值+1 超", () => {
    expect(decideOverflow(10, 10)).toBe(false);
    expect(decideOverflow(11, 10)).toBe(true);
  });

  it("decideOverflowByHeight：由真实高度/行高算 visibleLines 再判定", () => {
    // 行高 40px，内容高 640px => 16 行 > 10 => 折叠
    const r1 = decideOverflowByHeight(640, 40, 10);
    expect(r1.visibleLines).toBe(16);
    expect(r1.overflows).toBe(true);
    // 内容高 400px => 10 行 => 不折叠
    const r2 = decideOverflowByHeight(400, 40, 10);
    expect(r2.visibleLines).toBe(10);
    expect(r2.overflows).toBe(false);
  });

  it("decideOverflowByHeight：行高非法（0）时安全返回不折叠", () => {
    const r = decideOverflowByHeight(640, 0, 10);
    expect(r.visibleLines).toBe(0);
    expect(r.overflows).toBe(false);
  });
});
