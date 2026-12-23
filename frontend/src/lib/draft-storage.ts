/**
 * User-scoped temporary draft storage to prevent losing form/journal input
 * when a session expires (BR-01.5) while protecting shared browsers.
 */

const DRAFT_PREFIX = "hh_draft:";

interface StoredDraft<T> {
  userId: string;
  updatedAt: number;
  payload: T;
}

export function saveUserDraft<T>(userId: string, scopeKey: string, payload: T): void {
  if (typeof window === "undefined") return;
  const record: StoredDraft<T> = {
    userId,
    updatedAt: Date.now(),
    payload,
  };
  window.localStorage.setItem(`${DRAFT_PREFIX}${scopeKey}`, JSON.stringify(record));
}

export function loadUserDraft<T>(userId: string, scopeKey: string): T | null {
  if (typeof window === "undefined") return null;
  const raw = window.localStorage.getItem(`${DRAFT_PREFIX}${scopeKey}`);
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as StoredDraft<T>;
    if (parsed.userId !== userId) {
      window.localStorage.removeItem(`${DRAFT_PREFIX}${scopeKey}`);
      return null;
    }
    return parsed.payload;
  } catch {
    window.localStorage.removeItem(`${DRAFT_PREFIX}${scopeKey}`);
    return null;
  }
}

export function clearUserDraft(scopeKey: string): void {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(`${DRAFT_PREFIX}${scopeKey}`);
}

export function clearAllDrafts(): void {
  if (typeof window === "undefined") return;
  const keysToRemove: string[] = [];
  for (let i = 0; i < window.localStorage.length; i += 1) {
    const key = window.localStorage.key(i);
    if (key?.startsWith(DRAFT_PREFIX)) {
      keysToRemove.push(key);
    }
  }
  for (const key of keysToRemove) {
    window.localStorage.removeItem(key);
  }
}
