import { nasEnabled } from "./nas-flag";
import { bookResourceUrl, type BookIdentity } from "./book-resource";

let identity: BookIdentity | null = null;
let changingBook = false;
let resourceGeneration = 0;
let hydratedOwner: string | undefined;
export const LEDGER_CACHE_OWNER = "gongdi-ledger-v5-owner";

export const BOOK_CHANGED_MSG = "账号或台账已在其他页面切换，当前改动仍在本页。请先核对当前台账。";

export function bindBookRequest(userId: string, bookId: string): void {
  if (identity?.userId !== (userId || undefined) || identity?.bookId !== (bookId || undefined)) resourceGeneration++;
  identity = userId && bookId ? { userId, bookId } : null;
}

/** 页面里的记录链接使用与请求相同的来源身份，避免跨册打开同编号记录。 */
export function currentBookOwnerKey(): string | undefined {
  if (changingBook) return undefined;
  if (!nasEnabled()) return "local";
  return identity ? `${identity.userId}::${identity.bookId}` : undefined;
}

export function bookResourceHref(path: string): string | undefined {
  if (changingBook || (nasEnabled() && !identity)) return undefined;
  return bookResourceUrl(path, identity);
}

/** 在读取文件、转换图片、保存到本机的间隙再次校验。切走再切回也作废。 */
export function captureResourceRead(): () => void {
  const generation = resourceGeneration;
  const nas = nasEnabled();
  const check = () => {
    if (changingBook || resourceGeneration !== generation || nasEnabled() !== nas || (nas && !identity))
      throw new Error("账号或台账已切换，请从当前台账重新打开文件。");
  };
  check();
  return check;
}

export function setBookChanging(value: boolean): void {
  if (value && !changingBook) resourceGeneration++;
  changingBook = value;
}
export function bookChanging(): boolean { return changingBook; }

export function cachedBookOwner(): string {
  return hydratedOwner ?? localStorage.getItem(LEDGER_CACHE_OWNER) ?? "";
}

export function rememberCachedBookOwner(owner: string): void {
  hydratedOwner = owner;
  localStorage.setItem(LEDGER_CACHE_OWNER, owner);
}

/** 把归属与实际快照放在同一份缓存，旧标签不能用另一册的归属写入旧台账。 */
export const ledgerBookStorage = {
  getItem(key: string): string | null {
    const value = localStorage.getItem(key);
    hydratedOwner = undefined;
    if (value) {
      try {
        const parsed = JSON.parse(value) as { bookOwner?: string };
        hydratedOwner = parsed.bookOwner ?? localStorage.getItem(LEDGER_CACHE_OWNER) ?? "";
      } catch { /* 损坏缓存由持久化层处理。 */ }
    }
    return value;
  },
  setItem(key: string, value: string): void {
    if (identity) {
      const owner = `${identity.userId}::${identity.bookId}`;
      if (localStorage.getItem(LEDGER_CACHE_OWNER) !== owner) return;
      const parsed = JSON.parse(value) as Record<string, unknown>;
      localStorage.setItem(key, JSON.stringify({ ...parsed, bookOwner: owner }));
      hydratedOwner = owner;
      return;
    }
    localStorage.setItem(key, value);
  },
  removeItem(key: string): void { localStorage.removeItem(key); },
};

/** 保持调用开始时的预期归属。服务端始终按会话鉴权，预期头只用于拒绝错册。 */
export function captureBookRequest(userOnly = false) {
  const expected = identity;
  return (url: string, init?: RequestInit): Promise<Response> => {
    if (!expected) return fetch(url, init);
    const headers = new Headers(init?.headers);
    if (!userOnly) headers.set("X-Expected-Book", expected.bookId);
    headers.set("X-Expected-User", expected.userId);
    return fetch(url, { ...init, headers });
  };
}

export function bookFetch(url: string, init?: RequestInit): Promise<Response> {
  return captureBookRequest()(url, init);
}
