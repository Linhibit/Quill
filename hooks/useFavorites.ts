'use client';

import { useMemo, useSyncExternalStore } from 'react';
import {
  getFavoritesServerSnapshot,
  getFavoritesSnapshot,
  subscribeFavorites,
  toggleFavorite,
} from '@/lib/favorites';

/** 收藏状态：localStorage 为唯一持久化来源，同页面与跨标签页都会同步。 */
export function useFavorites() {
  const favorites = useSyncExternalStore(
    subscribeFavorites,
    getFavoritesSnapshot,
    getFavoritesServerSnapshot,
  );

  const favoriteSet = useMemo(() => new Set(favorites), [favorites]);

  return {
    favorites: favoriteSet,
    list: favorites,
    count: favorites.length,
    toggleFavorite,
  };
}
