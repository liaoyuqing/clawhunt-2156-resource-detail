import { describeBusinessFilter } from "../../logic/business-nav";
import type { BusinessFilter } from "../../logic/types";

const ALL_OPPS = [
  {
    "id": "opp-1",
    "enterpriseId": "ent-0001",
    "enterpriseName": "青禾智造科技（虚构）",
    "title": "寻求华南区渠道代理合作",
    "amount": "预估 30 万元 / 季度",
    "type": "渠道合作"
  },
  {
    "id": "opp-2",
    "enterpriseId": "ent-0002",
    "enterpriseName": "启航物流服务（虚构）",
    "title": "仓储自动化改造采购寻源",
    "amount": "预估 80 万元",
    "type": "采购需求"
  },
  {
    "id": "opp-3",
    "enterpriseId": "ent-0003",
    "enterpriseName": "恒信精工（虚构）",
    "title": "五轴加工外协订单",
    "amount": "预估 12 万元",
    "type": "外协订单"
  },
  {
    "id": "opp-4",
    "enterpriseId": "ent-0004",
    "enterpriseName": "拓远商贸（虚构）",
    "title": "华东区分销网点招募",
    "amount": "面议",
    "type": "渠道合作"
  },
  {
    "id": "opp-5",
    "enterpriseId": "ent-0005",
    "enterpriseName": "北岸空间运营（虚构）",
    "title": "联合办公空间招商",
    "amount": "面议",
    "type": "招商"
  }
];

const app = getApp<{ globalData: { pendingBusinessFilter: BusinessFilter | null } }>();

Page({
  data: {
    filterTitle: "全部商机",
    list: [] as typeof ALL_OPPS,
  },
  onShow() {
    const filter = app.globalData.pendingBusinessFilter;
    const filtered = filter ? ALL_OPPS.filter((o) => o.enterpriseId === filter.enterpriseId) : ALL_OPPS;
    this.setData({
      filterTitle: describeBusinessFilter(filter),
      list: filtered,
    });
    // 读取后不立即清空，便于截图核验；返回资源大厅再进入时由详情页覆写。
  },
});
