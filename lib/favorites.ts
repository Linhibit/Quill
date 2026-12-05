export const FAVORITES_STORAGE_KEY = 'quill:favorites';

const FAVORITES_CHANGE_EVENT = 'quill:favorites-changed';

const EMPTY_FAVORITES: readonly string[] = Object.freeze([]);

/** 内存中的最新快照，和 localStorage 保持同步；写入失败时仍保证当前页面可用。 */
let cachedFavorites: readonly string[] | null = null;

function parseFavorites(raw: string | null): readonly string[] {
  if (!raw) {
    return EMPTY_FAVORITES;
  }

  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return EMPTY_FAVORITES;
    }

    const unique = new Set<string>();
    for (const item of parsed) {
      if (typeof item === 'string' && item.trim() !== '') {
        unique.add(item.trim());
      }
    }
    return Object.freeze([...unique]);
  } catch {
    return EMPTY_FAVORITES;
  }
}

function readFromStorage(): readonly string[] {
  try {
    return parseFavorites(window.localStorage.getItem(FAVORITES_STORAGE_KEY));
  } catch {
    return EMPTY_FAVORITES;
  }
}

/** useSyncExternalStore 的客户端快照，必须返回稳定的引用。 */
export function getFavoritesSnapshot(): readonly string[] {
  if (typeof window === 'undefined') {
    return EMPTY_FAVORITES;
  }

  if (cachedFavorites === null) {
    cachedFavorites = readFromStorage();
  }
  return cachedFavorites;
}

/** 服务端与首帧快照：一律视为空，水合后再读取本地收藏。 */
export function getFavoritesServerSnapshot(): readonly string[] {
  return EMPTY_FAVORITES;
}

export function subscribeFavorites(onChange: () => void): () => void {
  const handleLocalChange = () => onChange();

  const handleStorage = (event: StorageEvent) => {
    if (event.key === null || event.key === FAVORITES_STORAGE_KEY) {
      cachedFavorites = null;
      onChange();
    }
  };

  window.addEventListener(FAVORITES_CHANGE_EVENT, handleLocalChange);
  window.addEventListener('storage', handleStorage);

  return () => {
    window.removeEventListener(FAVORITES_CHANGE_EVENT, handleLocalChange);
    window.removeEventListener('storage', handleStorage);
  };
}

/** 切换收藏，写入 localStorage 并通知同页面的其他订阅者。 */
export function toggleFavorite(word: string): readonly string[] {
  const current = getFavoritesSnapshot();
  const next = current.includes(word)
    ? current.filter((entry) => entry !== word)
    : [...current, word];

  cachedFavorites = Object.freeze(next);

  try {
    window.localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // 隐私模式下写入可能失败，当前会话内仍然可用。
  }

  window.dispatchEvent(new Event(FAVORITES_CHANGE_EVENT));
  return next;
}
