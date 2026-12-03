/** 描述折叠阈值（行） */
export const DESCRIPTION_COLLAPSE_LINES = 10;

/**
 * 在给定渲染宽度下按等宽字符栅格估算一段文字折行后的行数。
 * 之所以不用 wx.createSelectorQuery 实测高度，是因为折叠判断必须在
 * setData 之前就能给出确定值；这里以「字符宽度单位」估算，逻辑可单测。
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

export interface DescriptionView {
  /** 折行后的估算总行数 */
  totalLines: number;
  /** 是否超过阈值需要折叠 */
  overflows: boolean;
  /** 当前是否已展开 */
  expanded: boolean;
  /** 是否要显示「展开」入口 */
  showToggle: boolean;
}

export function resolveDescriptionView(
  text: string,
  expanded: boolean,
  options?: { widthUnits?: number; threshold?: number }
): DescriptionView {
  const widthUnits = options?.widthUnits ?? 34;
  const threshold = options?.threshold ?? DESCRIPTION_COLLAPSE_LINES;
  const totalLines = measureWrappedLines(text, widthUnits);
  const overflows = totalLines > threshold;
  return {
    totalLines,
    overflows,
    expanded: expanded && overflows,
    showToggle: overflows,
  };
}
