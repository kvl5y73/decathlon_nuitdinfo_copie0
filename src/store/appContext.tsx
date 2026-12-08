import { createContext, useContext, useCallback, useMemo, useEffect, useReducer } from 'react';

export type Theme = 'light' | 'dark' | 'system';
export type AIMode = 'off' | 'beginner' | 'expert';

export interface AppState {
  theme: Theme;
  selectedProductId: string;
  readingMode: boolean;
  textScale: 1 | 1.15 | 1.3;
  dyslexiaFont: boolean;
  aiMode: AIMode;
}

type AppAction =
  | { type: 'SET_THEME'; theme: Theme }
  | { type: 'SELECT_PRODUCT'; id: string }
  | { type: 'SET_READING_MODE'; value: boolean }
  | { type: 'SET_TEXT_SCALE'; value: 1 | 1.15 | 1.3 }
  | { type: 'SET_DYSLEXIA'; value: boolean }
  | { type: 'SET_AI_MODE'; mode: AIMode };

export interface AppContextValue {
  state: AppState;
  dispatch: React.Dispatch<AppAction>;
  resolvedTheme: 'light' | 'dark';
  toggleTheme: () => void;
  setTextScale: (v: 1 | 1.15 | 1.3) => void;
}

const initialState: AppState = {
  theme: 'system',
  selectedProductId: '',
  readingMode: false,
  textScale: 1,
  dyslexiaFont: false,
  aiMode: 'off',
};

function appReducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case 'SET_THEME':
      return { ...state, theme: action.theme };
    case 'SELECT_PRODUCT':
      return { ...state, selectedProductId: action.id };
    case 'SET_READING_MODE':
      return { ...state, readingMode: action.value };
    case 'SET_TEXT_SCALE':
      return { ...state, textScale: action.value };
    case 'SET_DYSLEXIA':
      return { ...state, dyslexiaFont: action.value };
    case 'SET_AI_MODE':
      return { ...state, aiMode: action.mode };
    default:
      return state;
  }
}

export const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(appReducer, initialState);

  // Persist theme & pref
  useEffect(() => {
    const root = document.documentElement;
    const resolved =
      state.theme === 'system'
        ? window.matchMedia('(prefers-color-scheme: dark)').matches
          ? 'dark'
          : 'light'
        : state.theme;
    root.classList.toggle('dark', resolved === 'dark');
    if (state.dyslexiaFont) root.classList.add('font-dyslexia');
    else root.classList.remove('font-dyslexia');
    root.style.setProperty('--font-size-scale', String(state.textScale));
    try {
      localStorage.setItem('caméléon:theme', state.theme);
      localStorage.setItem('caméléon:a11y', JSON.stringify({ readingMode: state.readingMode, textScale: state.textScale, dyslexiaFont: state.dyslexiaFont, aiMode: state.aiMode }));
    } catch {}
  }, [state.theme, state.readingMode, state.textScale, state.dyslexiaFont, state.aiMode]);

  useEffect(() => {
    try {
      const saved = localStorage.getItem('caméléon:theme');
      if (saved) dispatch({ type: 'SET_THEME', theme: saved as Theme });
      const a11y = localStorage.getItem('caméléon:a11y');
      if (a11y) {
        const p = JSON.parse(a11y);
        if (typeof p.readingMode === 'boolean') dispatch({ type: 'SET_READING_MODE', value: p.readingMode });
        if (p.textScale) dispatch({ type: 'SET_TEXT_SCALE', value: p.textScale });
        if (typeof p.dyslexiaFont === 'boolean') dispatch({ type: 'SET_DYSLEXIA', value: p.dyslexiaFont });
        if (p.aiMode) dispatch({ type: 'SET_AI_MODE', mode: p.aiMode });
      }
    } catch {}
  }, []);

  const resolvedTheme =
    state.theme === 'system'
      ? window.matchMedia('(prefers-color-scheme: dark)').matches
        ? 'dark'
        : 'light'
      : state.theme;

  const toggleTheme = useCallback(() => {
    dispatch({ type: 'SET_THEME', theme: state.theme === 'dark' ? 'light' : state.theme === 'light' ? 'system' : 'dark' });
  }, [state.theme]);

  const setTextScale = useCallback((v: 1 | 1.15 | 1.3) => {
    dispatch({ type: 'SET_TEXT_SCALE', value: v });
  }, []);

  const value = useMemo<AppContextValue>(
    () => ({ state, dispatch, resolvedTheme, toggleTheme, setTextScale }),
    [state, resolvedTheme, toggleTheme, setTextScale]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export const useApp = (): AppContextValue => {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within an AppProvider');
  return ctx;
};
