import { describe, it, expect } from "vitest";
import { buildSharePayload, DEFAULT_SHARE_COVER } from "../miniprogram/logic/share";

describe("分享参数", () => {
  it("标题=资源标题，图=首张图片", () => {
    const p = buildSharePayload({ id: "res-1", title: "城东路演厅", images: ["/a.png", "/b.png"] });
    expect(p.title).toBe("城东路演厅");
    expect(p.imageUrl).toBe("/a.png");
    expect(p.path).toBe("/pkg-resource/detail/index?id=res-1");
  });

  it("无图片时使用默认封面", () => {
    const p = buildSharePayload({ id: "res-2", title: "无图资源", images: [] });
    expect(p.imageUrl).toBe(DEFAULT_SHARE_COVER);
  });

  it("详情为空时也返回默认封面与标题", () => {
    const p = buildSharePayload(null);
    expect(p.title).toBe("会员空间资源");
    expect(p.imageUrl).toBe(DEFAULT_SHARE_COVER);
  });

  it("id 会做 URL 编码", () => {
    const p = buildSharePayload({ id: "a b", title: "t", images: ["/x.png"] });
    expect(p.path).toBe("/pkg-resource/detail/index?id=a%20b");
  });
});
