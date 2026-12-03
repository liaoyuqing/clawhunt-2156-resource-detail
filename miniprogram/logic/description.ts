/** 描述折叠阈值（行） */
export const DESCRIPTION_COLLAPSE_LINES = 10;

/**
 * 真实布局测量不可用时，按等宽字符栅格估算折行行数的 fallback。
 * 主判定不依赖本函数：详情页优先用 wx.createSelectorQuery().boundingClientRect()
 * 量出隐藏测量节点的真实高度与单行行高，再由 decideOverflow(visibleLines, 10) 判定；
 * 仅当测量查询失败（拿不到高度或行高）时才回退到本估算。
 *
 * 宽度单位约定：中日韩字符与全角标点算 2，其余算 1（与常见等宽排版一致）。
 * @param text 原始文本（保留换行）
 * @param widthUnits 每行可容纳的宽度单位数
 */
export function measureWrappedLines(text: string, widthUnits: number): number {
  if (widthUnits <= 0) return 0;
  const paragraphs = String(text ?? "").split(/\r\n|\r|\n/);
  let total = 0;
  for (const para of paragraphs) {
    let lineUnits = 0;
    let lineCount = 1;
    for (const ch of Array.from(para)) {
      const w = charWidthUnits(ch);
      if (lineUnits + w > widthUnits) {
        lineCount += 1;
        lineUnits = w;
      } else {
        lineUnits += w;
      }
    }
    total += lineCount;
  }
  return total;
}

export function charWidthUnits(ch: string): number {
  const code = ch.codePointAt(0) ?? 0;
  // 中日韩统一表意文字、全角标点、主要东亚宽字符区
  const wide =
    (code >= 0x1100 && code <= 0x115f) ||
    (code >= 0x2e80 && code <= 0xa4cf) ||
    (code >= 0xac00 && code <= 0xd7a3) ||
    (code >= 0xf900 && code <= 0xfaff) ||
    (code >= 0xfe30 && code <= 0xfe6f) ||
    (code >= 0xff00 && code <= 0xff60) ||
    (code >= 0xffe0 && code <= 0xffe6) ||
    (code >= 0x20000 && code <= 0x3fffd);
  return wide ? 2 : 1;
}

/**
 * 由「显示行数」判定是否超过折叠阈值。主判定（真实测量）与 fallback 都复用本函数，
 * 保证边界语义只有一处定义，可在 vitest 里直接单测。
 */
export function decideOverflow(visibleLines: number, threshold: number = DESCRIPTION_COLLAPSE_LINES): boolean {
  if (!(visibleLines >= 0)) return false;
  return visibleLines > threshold;
}

/**
 * 由真实测量的高度与单行行高计算显示行数并判定是否折叠。
 * @param contentHeight 描述全文在真实布局下的像素高度
 * @param lineHeight 单行行高的像素值（>0）
 */
export function decideOverflowByHeight(
  contentHeight: number,
  lineHeight: number,
  threshold: number = DESCRIPTION_COLLAPSE_LINES
): { visibleLines: number; overflows: boolean } {
  if (!(lineHeight > 0) || !(contentHeight >= 0)) {
    return { visibleLines: 0, overflows: false };
  }
  const visibleLines = Math.round(contentHeight / lineHeight);
  return { visibleLines, overflows: decideOverflow(visibleLines, threshold) };
}

export interface DescriptionView {
  /** 折行后的总行数（真实测量优先，估算为 fallback） */
  totalLines: number;
  /** 是否超过阈值需要折叠 */
  overflows: boolean;
  /** 当前是否已展开 */
  expanded: boolean;
  /** 是否要显示「展开」入口 */
  showToggle: boolean;
  /** 本次判定来源：measured=真实布局测量 / estimated=fallback 估算 */
  source: "measured" | "estimated";
}

/**
 * 组合最终视图状态。
 * @param visibleLines 真实测量的显示行数（拿不到则传 null 触发 fallback）
 * @param text 原文，fallback 时用于估算
 * @param expanded 当前是否展开
 */
export function resolveDescriptionView(
  visibleLines: number | null,
  text: string,
  expanded: boolean,
  options?: { widthUnits?: number; threshold?: number }
): DescriptionView {
  const widthUnits = options?.widthUnits ?? 34;
  const threshold = options?.threshold ?? DESCRIPTION_COLLAPSE_LINES;
  let totalLines: number;
  let source: "measured" | "estimated";
  if (visibleLines !== null && visibleLines !== undefined && visibleLines >= 0) {
    totalLines = visibleLines;
    source = "measured";
  } else {
    totalLines = measureWrappedLines(text, widthUnits);
    source = "estimated";
  }
  const overflows = totalLines > threshold;
  return {
    totalLines,
    overflows,
    expanded: expanded && overflows,
    showToggle: overflows,
    source,
  };
}
