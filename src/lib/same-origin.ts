/**
 * 同源校验：请求带 Origin/Referer 且与本站不同源时拒绝（拦截跨站操作）。
 * 兼容反向代理：反代常把 Host 改写成内网地址，真正的对外域名在 X-Forwarded-Host 里，
 * 只比 Host 会把「反代 + 域名访问」的合法请求误判成 403（来源不一致）。
 */
export function checkSameOrigin(headers: { get(name: string): string | null }): boolean {
  const origin = headers.get("origin") || headers.get("referer");
  if (!origin) return true; // 非浏览器上下文（脚本）仍需具体接口鉴权
  let host: string;
  try {
    host = new URL(origin).host.toLowerCase();
  } catch {
    return false;
  }
  const candidates = [headers.get("host"), headers.get("x-forwarded-host")]
    .filter((h): h is string => Boolean(h))
    .flatMap((h) => h.split(","))
    .map((h) => h.trim().toLowerCase())
    .filter(Boolean);
  return candidates.includes(host);
}
