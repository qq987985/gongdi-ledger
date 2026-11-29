export interface BookIdentity {
  userId: string;
  bookId: string;
}

/** 浏览器打开图片或下载表格时无法附加自定义请求头，把来源作为校验条件放进链接。 */
export function bookResourceUrl(path: string, source: BookIdentity | null): string {
  if (!source) return path;
  const query = new URLSearchParams({ expectedBook: source.bookId, expectedUser: source.userId });
  return `${path}${path.includes("?") ? "&" : "?"}${query}`;
}

export function resourceMatchesBook(url: URL, userId: string | undefined, bookId: string): boolean {
  const book = url.searchParams.get("expectedBook");
  const user = url.searchParams.get("expectedUser");
  if (book === null && user === null) return true; // 旧书签仍按已登录会话检查权限。
  return book === bookId && user === userId;
}
