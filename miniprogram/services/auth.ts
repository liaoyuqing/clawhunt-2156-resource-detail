/**
 * 认证/实名校验对接点。
 * 真实环境应调用企业实名认证流程（例如跳转认证页并等待结果）。
 * 演示环境用 wx.showModal 模拟，确认后视为通过，便于验证 need_auth 链路。
 */
export function ensureVerified(): Promise<boolean> {
  return new Promise((resolve) => {
    wx.showModal({
      title: "企业实名认证",
      content: "对接该资源需完成企业实名认证，是否前往认证？",
      confirmText: "去认证",
      cancelText: "取消",
      success: (res) => resolve(!!res.confirm),
      fail: () => resolve(false),
    });
  });
}
