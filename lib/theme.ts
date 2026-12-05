export type Theme = 'light' | 'dark';

export const THEME_STORAGE_KEY = 'quill:theme';

export function isTheme(value: unknown): value is Theme {
  return value === 'light' || value === 'dark';
}

/** 读取用户显式保存的主题；没有保存过则返回 null。 */
export function getStoredTheme(): Theme | null {
  if (typeof window === 'undefined') {
    return null;
  }

  try {
    const value = window.localStorage.getItem(THEME_STORAGE_KEY);
    return isTheme(value) ? value : null;
  } catch {
    return null;
  }
}

/** 跟随系统偏好。 */
export function getSystemTheme(): Theme {
  if (typeof window === 'undefined') {
    return 'light';
  }

  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

/** 页面实际生效的主题：用户选择优先，否则跟随系统。 */
export function getResolvedTheme(): Theme {
  return getStoredTheme() ?? getSystemTheme();
}

/** 应用主题并持久化。 */
export function applyTheme(theme: Theme): void {
  if (typeof document === 'undefined') {
    return;
  }

  document.documentElement.classList.toggle('dark', theme === 'dark');

  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // 隐私模式下 localStorage 可能不可写，忽略即可，当前页面仍然生效。
  }
}

/**
 * 在 React 水合前同步执行的内联脚本，避免刷新时先亮后暗的闪烁。
 * 主题只可能来自 localStorage 或系统偏好，因此直接写死字符串以保证可内联。
 */
export const themeInitScript = `(function(){try{var stored=localStorage.getItem('quill:theme');var dark=stored==='dark'||(stored!=='light'&&window.matchMedia('(prefers-color-scheme: dark)').matches);document.documentElement.classList.toggle('dark',dark);}catch(e){}})();`;
