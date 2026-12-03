// 领域类型定义（与后端业务表字段保持一致的口径：id 使用 UUID 字符串，
// 金额以「分」为整数，软删除字段为 deletedAt）。

export type ConnectState =
  | "can_connect"
  | "requested"
  | "own_resource"
  | "need_auth"
  | "closed";

export interface ResourceImage {
  url: string;
}

export interface Enterprise {
  id: string;
  name: string;
  /** 虚构的行业标签 */
  industry: string;
  /** 虚构的会员等级文案 */
  memberLevel: string;
  logo: string;
}

export interface ResourceDetail {
  id: string;
  /** 顶部类型标签，例如「厂房」「设备」「渠道」 */
  typeLabel: string;
  /** 顶部分类标签，例如「产业资源 / 供应链」 */
  categoryLabel: string;
  title: string;
  publishedAt: string;
  validUntil: string;
  viewCount: number;
  images: string[];
  description: string;
  industryTags: string[];
  enterprise: Enterprise;
  connectState: ConnectState;
  /** 供按钮区展示的提示文案（例如需求审核中） */
  statusHint?: string;
}

export interface BusinessFilter {
  enterpriseId: string;
  enterpriseName: string;
}

export interface ApiResult<T> {
  code: number;
  data: T | null;
  message: string;
}
