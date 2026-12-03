// 应用入口。全局只保留两个演示用途的字段：
// pendingBusinessFilter 用于把资源详情页选中的企业筛选传递到商机 tab
// （微信 switchTab 不允许携带查询串，故用全局数据通道传递，详见 README）。
App({
  globalData: {
    pendingBusinessFilter: null as null | { enterpriseId: string; enterpriseName: string },
    lastConnectIntent: null as unknown,
  },
});
