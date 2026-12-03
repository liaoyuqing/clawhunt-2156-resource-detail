import type { BusinessFilter } from "./types";

/**
 * 构造从资源详情页跳转到「商机」tab 的导航计划。
 * 微信 switchTab 不允许携带 query，因此筛选条件写入全局数据通道，
 * 商机页 onShow 时读取并清空（见 README 的对接点说明）。
 */
export interface BusinessNavPlan {
  method: "switchTab";
  url: "/pages/business/index";
  filter: BusinessFilter;
}

export function buildBusinessNavPlan(enterprise: { id: string; name: string }): BusinessNavPlan {
  return {
    method: "switchTab",
    url: "/pages/business/index",
    filter: { enterpriseId: enterprise.id, enterpriseName: enterprise.name },
  };
}

/** 商机页读取筛选条件时应产出的可见标题，用于单测断言 */
export function describeBusinessFilter(filter: BusinessFilter | null): string {
  if (!filter) return "全部商机";
  return "筛选：" + filter.enterpriseName;
}
