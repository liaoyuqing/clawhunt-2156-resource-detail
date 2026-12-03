export interface SharePayload {
  title: string;
  imageUrl: string;
  path: string;
}

/** 无图时使用的默认封面（工程内置图） */
export const DEFAULT_SHARE_COVER = "/assets/share-default.png";

/**
 * 计算 onShareAppMessage 的返回参数：
 * - 标题取资源标题
 * - 分享图取首张图片，无图时用默认封面
 * - 路径回到本详情页并带上 id
 */
export function buildSharePayload(
  detail: { id: string; title: string; images: string[] } | null
): SharePayload {
  if (!detail) {
    return { title: "会员空间资源", imageUrl: DEFAULT_SHARE_COVER, path: "/pkg-resource/detail/index" };
  }
  const first = detail.images && detail.images.length > 0 ? detail.images[0] : "";
  return {
    title: detail.title,
    imageUrl: first || DEFAULT_SHARE_COVER,
    path: "/pkg-resource/detail/index?id=" + encodeURIComponent(detail.id),
  };
}
