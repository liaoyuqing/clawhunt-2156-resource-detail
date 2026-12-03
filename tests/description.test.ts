import { describe, it, expect } from "vitest";
import {
  measureWrappedLines,
  resolveDescriptionView,
  DESCRIPTION_COLLAPSE_LINES,
} from "../miniprogram/logic/description";

describe("描述折叠阈值 10 行", () => {
  it("阈值常量为 10", () => {
    expect(DESCRIPTION_COLLAPSE_LINES).toBe(10);
  });

  it("恰好 10 行不折叠", () => {
    // 每行恰好 4 个中文（每个宽 2，widthUnits=8）
    const line = "内容内容";
    const text = Array.from({ length: 10 }).map(() => line).join("\n");
    expect(measureWrappedLines(text, 8)).toBe(10);
    const view = resolveDescriptionView(text, false, { widthUnits: 8, threshold: 10 });
    expect(view.totalLines).toBe(10);
    expect(view.overflows).toBe(false);
    expect(view.showToggle).toBe(false);
  });

  it("11 行触发折叠并显示展开", () => {
    const line = "内容内容";
    const text = Array.from({ length: 11 }).map(() => line).join("\n");
    expect(measureWrappedLines(text, 8)).toBe(11);
    const view = resolveDescriptionView(text, false, { widthUnits: 8, threshold: 10 });
    expect(view.overflows).toBe(true);
    expect(view.showToggle).toBe(true);
    expect(view.expanded).toBe(false);
  });

  it("展开后 expanded=true", () => {
    const line = "内容内容";
    const text = Array.from({ length: 11 }).map(() => line).join("\n");
    const view = resolveDescriptionView(text, true, { widthUnits: 8, threshold: 10 });
    expect(view.expanded).toBe(true);
  });

  it("自动换行同样计入行数", () => {
    // 一行容纳 8 宽度单位；10 个中文字=20 单位 => 3 行
    const text = "一二三四五六七八九十";
    expect(measureWrappedLines(text, 8)).toBe(3);
  });

  it("保留换行：空行也计入", () => {
    expect(measureWrappedLines("a\n\nb", 8)).toBe(3);
  });

  it("短描述不折叠", () => {
    const view = resolveDescriptionView("一句话说明", false, { widthUnits: 40, threshold: 10 });
    expect(view.overflows).toBe(false);
    expect(view.showToggle).toBe(false);
  });
});
