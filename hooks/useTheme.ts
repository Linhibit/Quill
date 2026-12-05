'use client';

import { useCallback, useEffect, useState } from 'react';
import { applyTheme, getResolvedTheme, type Theme } from '@/lib/theme';

/**
 * 主题状态。首屏先按 light 渲染（与服务端输出一致），
 * 挂载后读取真实主题，避免 hydration 不一致。
 */
export function useTheme() {
  const [theme, setTheme] = useState<Theme>('light');

  useEffect(() => {
    setTheme(getResolvedTheme());
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme((current) => {
      const next: Theme = current === 'dark' ? 'light' : 'dark';
      applyTheme(next);
      return next;
    });
  }, []);

  return { theme, toggleTheme };
}
