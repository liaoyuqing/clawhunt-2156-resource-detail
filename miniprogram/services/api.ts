import type { ApiResult, ResourceDetail } from "../logic/types";
import { MOCK_RESOURCES, NOT_FOUND_MESSAGE } from "./mock";

/**
 * 数据访问层。
 *
 * ===== 真实接口对接点（README 有同步说明） =====
 * 当前为 mock 实现，正式接入后端时只需替换本文件的 getResourceDetail：
 *   GET {BASE_URL}/api/v1/resources/{id}?org_id=&site_id=
 *   响应：{ code: 0, data: ResourceDetail, message: "ok" }
 * 字段口径与 logic/types.ts 的 ResourceDetail 一一对应。
 *
 * 截图用「mock 参数」：本工程额外支持 mockState 参数，直接指定返回哪种
 * connect_state 的资源，仅用于演示/取证；真实环境忽略该参数。
 *   ?id=res-1&mockState=requested
 */
export const RESOURCE_DETAIL_ENDPOINT = "/api/v1/resources/{id}";

export interface GetResourceArgs {
  id: string;
  /** 演示用：覆盖 connect_state（can_connect/requested/own_resource/need_auth/closed） */
  mockState?: string;
}

export async function getResourceDetail(args: GetResourceArgs): Promise<ApiResult<ResourceDetail>> {
  // === 真实接口处（示例，保留注释便于对接）===
  // const res = await new Promise<WechatMiniprogram.RequestSuccessCallbackResult>((resolve, reject) =>
  //   wx.request({ url: buildUrl(args.id), method: "GET", success: resolve, fail: reject })
  // );
  // return res.data as ApiResult<ResourceDetail>;

  // === 当前 mock 实现 ===
  await new Promise<void>((resolve) => setTimeout(resolve, 60));
  let record: ResourceDetail | undefined = MOCK_RESOURCES[args.id];
  if (!record && args.mockState) {
    record = Object.values(MOCK_RESOURCES).find((r) => r.connectState === args.mockState);
  }
  if (!record) {
    return { code: 404, data: null, message: NOT_FOUND_MESSAGE };
  }
  if (args.mockState) {
    record = { ...record, connectState: args.mockState as ResourceDetail["connectState"] };
  }
  return { code: 0, data: record, message: "ok" };
}
