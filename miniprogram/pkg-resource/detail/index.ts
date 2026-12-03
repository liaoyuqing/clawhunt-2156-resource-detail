import { getResourceDetail } from "../../services/api";
import { resolveConnectButton, type ConnectButton } from "../../logic/connect-state";
import { resolveDescriptionView, type DescriptionView } from "../../logic/description";
import { buildSharePayload } from "../../logic/share";
import { buildBusinessNavPlan } from "../../logic/business-nav";
import { ensureVerified } from "../../services/auth";
import type { ResourceDetail } from "../../logic/types";

const app = getApp<{
  globalData: { pendingBusinessFilter: unknown; lastConnectIntent: unknown };
}>();

const EMPTY_DESC_VIEW: DescriptionView = {
  totalLines: 0,
  overflows: false,
  expanded: false,
  showToggle: false,
  source: "estimated",
};

interface DetailData {
  loading: boolean;
  notFound: boolean;
  emptyText: string;
  detail: ResourceDetail | null;
  connectButton: ConnectButton | null;
  descView: DescriptionView;
  descClamped: boolean;
  showIntent: boolean;
  gridClass: string;
}

Page({
  data: {
    loading: true,
    notFound: false,
    emptyText: "资源不存在或已删除",
    detail: null,
    connectButton: null,
    descView: { ...EMPTY_DESC_VIEW },
    descClamped: false,
    showIntent: false,
    gridClass: "grid",
  } as DetailData,

  resourceId: "",
  mockState: "",

  onLoad(options: Record<string, string | undefined>) {
    this.resourceId = options.id || "";
    this.mockState = options.mockState || "";
    this.loadDetail();
  },

  async loadDetail() {
    this.setData({ loading: true, notFound: false });
    const res = await getResourceDetail({ id: this.resourceId, mockState: this.mockState });
    if (res.code !== 0 || !res.data) {
      this.setData({
        loading: false,
        notFound: true,
        emptyText: res.message || "资源不存在或已删除",
        detail: null,
        connectButton: null,
      });
      return;
    }
    const detail = res.data;
    const button = resolveConnectButton(detail.connectState);
    const imgCount = detail.images.length;
    // 先把 detail 渲染出来（隐藏测量节点依赖 detail 渲染全文），再在回调里做真实测量
    this.setData(
      {
        loading: false,
        notFound: false,
        detail,
        connectButton: button,
        descView: { ...EMPTY_DESC_VIEW },
        descClamped: false,
        gridClass: imgCount === 1 ? "single" : "grid",
      },
      () => this.measureDescription(detail.description)
    );
  },

  /**
   * 真实布局测量：量隐藏测量节点的全文高度与单行行高，
   * visibleLines = round(contentHeight / lineHeight)，超过阈值才折叠。
   * 若测量查询失败（拿不到高度/行高），回退到字符栅格估算（resolveDescriptionView 传 null）。
   */
  measureDescription(text: string) {
    const query = wx.createSelectorQuery().in(this);
    query.select("#desc-measure").boundingClientRect();
    query.select("#desc-probe-line").boundingClientRect();
    query.exec((res: WechatMiniprogram.BoundingClientRectCallbackResult[]) => {
      const contentRect = res && res[0];
      const lineRect = res && res[1];
      const contentHeight = contentRect ? contentRect.height : 0;
      const lineHeight = lineRect ? lineRect.height : 0;
      let visibleLines: number | null = null;
      if (typeof contentHeight === "number" && typeof lineHeight === "number" && lineHeight > 0) {
        visibleLines = Math.round(contentHeight / lineHeight);
      }
      const descView = resolveDescriptionView(visibleLines, text, false, {
        widthUnits: 40,
        threshold: 10,
      });
      this.setData({ descView, descClamped: descView.overflows });
    });
  },

  onPreviewImage(e: WechatMiniprogram.TouchEvent) {
    const index = Number(e.currentTarget.dataset.index) || 0;
    const urls = (this.data.detail && this.data.detail.images) || [];
    if (urls.length === 0) return;
    wx.previewImage({ current: urls[index], urls });
  },

  onToggleDesc() {
    const dv = this.data.descView;
    if (!dv.showToggle) return;
    const expanded = !dv.expanded;
    this.setData({ descView: { ...dv, expanded }, descClamped: dv.overflows && !expanded });
  },

  onEnterpriseTap() {
    const detail = this.data.detail;
    if (!detail) return;
    // 企业卡片点击：回到商机 tab，并按该企业筛选
    const plan = buildBusinessNavPlan(detail.enterprise);
    app.globalData.pendingBusinessFilter = plan.filter;
    wx.switchTab({ url: plan.url });
  },

  onConnectTap() {
    const btn = this.data.connectButton;
    if (!btn || !btn.enabled) return;
    switch (btn.action) {
      case "open-intent-popup":
        // can_connect：打开对接意向弹层（真实弹层由对接工单实现，本页只抛事件）
        this.setData({ showIntent: true });
        break;
      case "navigate-my-connect":
        wx.navigateTo({ url: "/pages/my-connect/index" });
        break;
      case "navigate-my-publish":
        wx.navigateTo({ url: "/pages/my-publish/index" });
        break;
      case "ensure-verified":
        ensureVerified().then((ok) => {
          if (!ok) return;
          const detail = this.data.detail;
          if (!detail) return;
          const next = { ...detail, connectState: "can_connect" as const };
          this.setData({ detail: next, connectButton: resolveConnectButton("can_connect") });
          wx.showToast({ title: "认证通过，现在可以对接", icon: "none" });
        });
        break;
      default:
        break;
    }
  },

  onIntentConfirm() {
    // 抛出对接事件（真实场景由对接工单页面接收）
    app.globalData.lastConnectIntent = {
      resourceId: this.resourceId,
      at: Date.now(),
    };
    this.setData({ showIntent: false });
    wx.showToast({ title: "已提交对接意向", icon: "none" });
  },

  onIntentCancel() {
    this.setData({ showIntent: false });
  },

  onIntentPopupChange(e: WechatMiniprogram.CustomEvent<{ visible: boolean }>) {
    this.setData({ showIntent: !!e.detail.visible });
  },

  onBackToHall() {
    wx.switchTab({ url: "/pages/index/index" });
  },

  onShareAppMessage() {
    const detail = this.data.detail;
    return buildSharePayload(
      detail ? { id: detail.id, title: detail.title, images: detail.images } : null
    );
  },
});
