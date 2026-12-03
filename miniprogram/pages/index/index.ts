import { MOCK_RESOURCES } from "../../services/mock";

const LABEL: Record<string, string> = {
  can_connect: "可对接",
  requested: "已申请",
  own_resource: "我的发布",
  need_auth: "需认证",
  closed: "已下架",
};

Page({
  data: {
    list: [] as Array<{ id: string; title: string; typeLabel: string; categoryLabel: string; images: string[]; connectLabel: string }>,
  },
  onShow() {
    // 从资源大厅进入商机，始终应是「全部商机」：清掉任何残留筛选。
    const app = getApp<{ globalData: { pendingBusinessFilter: unknown } }>();
    app.globalData.pendingBusinessFilter = null;
    const list = Object.values(MOCK_RESOURCES).map((r) => ({
      id: r.id,
      title: r.title,
      typeLabel: r.typeLabel,
      categoryLabel: r.categoryLabel,
      images: r.images,
      connectLabel: LABEL[r.connectState] || "可对接",
    }));
    this.setData({ list });
  },
  onOpen(e: WechatMiniprogram.TouchEvent) {
    const id = e.currentTarget.dataset.id;
    if (!id) return;
    wx.navigateTo({ url: "/pkg-resource/detail/index?id=" + id });
  },
});
