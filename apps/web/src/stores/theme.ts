import { create } from 'zustand';

export type Theme = 'dark' | 'light';

function readInitial(): Theme {
  try {
    return localStorage.getItem('orqestra-theme') === 'light' ? 'light' : 'dark';
  } catch {
    return 'dark';
  }
}

function apply(theme: Theme) {
  document.documentElement.classList.toggle('dark', theme === 'dark');
  try {
    localStorage.setItem('orqestra-theme', theme);
  } catch {
    /* storage unavailable: theme still applies for this session */
  }
}

interface ThemeState {
  theme: Theme;
  toggle: () => void;
}

export const useThemeStore = create<ThemeState>((set, get) => ({
  theme: readInitial(),
  toggle: () => {
    const next: Theme = get().theme === 'dark' ? 'light' : 'dark';
    apply(next);
    set({ theme: next });
  },
}));
