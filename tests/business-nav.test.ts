import { describe, it, expect } from "vitest";
import { buildBusinessNavPlan, describeBusinessFilter } from "../miniprogram/logic/business-nav";

describe("企业卡片跳商机并带筛选", () => {
  it("导航计划指向商机 tab 且携带企业筛选", () => {
    const plan = buildBusinessNavPlan({ id: "ent-9", name: "示例企业（虚构）" });
    expect(plan.method).toBe("switchTab");
    expect(plan.url).toBe("/pages/business/index");
    expect(plan.filter).toEqual({ enterpriseId: "ent-9", enterpriseName: "示例企业（虚构）" });
  });

  it("筛选标题文案正确", () => {
    expect(describeBusinessFilter({ enterpriseId: "ent-9", enterpriseName: "示例企业（虚构）" })).toBe(
      "筛选：示例企业（虚构）"
    );
    expect(describeBusinessFilter(null)).toBe("全部商机");
  });
});
