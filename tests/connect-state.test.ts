import { describe, it, expect } from "vitest";
import { resolveConnectButton } from "../miniprogram/logic/connect-state";
import type { ConnectState } from "../miniprogram/logic/types";

describe("connect_state -> 按钮文案/可点性", () => {
  const cases: Array<{ state: ConnectState; text: string; enabled: boolean; action: string }> = [
    { state: "can_connect", text: "我想对接", enabled: true, action: "open-intent-popup" },
    { state: "requested", text: "已提交意向，查看进度", enabled: true, action: "navigate-my-connect" },
    { state: "own_resource", text: "这是我的发布", enabled: true, action: "navigate-my-publish" },
    { state: "need_auth", text: "认证后可对接", enabled: true, action: "ensure-verified" },
    { state: "closed", text: "资源已下架", enabled: false, action: "none" },
  ];

  for (const c of cases) {
    it(`${c.state} 文案=${c.text} 可点=${c.enabled}`, () => {
      const btn = resolveConnectButton(c.state);
      expect(btn.text).toBe(c.text);
      expect(btn.enabled).toBe(c.enabled);
      expect(btn.action).toBe(c.action);
    });
  }

  it("closed 态不可点击", () => {
    expect(resolveConnectButton("closed").enabled).toBe(false);
  });

  it("未知状态兜底为不可点击", () => {
    const btn = resolveConnectButton("unknown" as ConnectState);
    expect(btn.enabled).toBe(false);
    expect(btn.action).toBe("none");
  });
});
