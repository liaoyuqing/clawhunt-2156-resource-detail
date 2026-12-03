import type { ConnectState } from "./types";

export interface ConnectButton {
  state: ConnectState;
  /** 按钮文案 */
  text: string;
  /** 是否可点击 */
  enabled: boolean;
  /** 点击后的动作类型，便于页面分发与单测断言 */
  action:
    | "open-intent-popup"
    | "navigate-my-connect"
    | "navigate-my-publish"
    | "ensure-verified"
    | "none";
}

const TABLE: Record<ConnectState, Omit<ConnectButton, "state">> = {
  can_connect: { text: "我想对接", enabled: true, action: "open-intent-popup" },
  requested: { text: "已提交意向，查看进度", enabled: true, action: "navigate-my-connect" },
  own_resource: { text: "这是我的发布", enabled: true, action: "navigate-my-publish" },
  need_auth: { text: "认证后可对接", enabled: true, action: "ensure-verified" },
  closed: { text: "资源已下架", enabled: false, action: "none" },
};

export function resolveConnectButton(state: ConnectState): ConnectButton {
  const row = TABLE[state];
  if (!row) {
    // 未知状态按不可点击处理，避免误触发对接
    return { state, text: "暂不可对接", enabled: false, action: "none" };
  }
  return { state, ...row };
}
