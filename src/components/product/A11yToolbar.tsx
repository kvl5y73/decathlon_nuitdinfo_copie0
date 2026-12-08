import { useApp } from '../../store/appContext';
import { EyeOff, TextCursorInput, Type, Ear, Sun, Moon } from 'lucide-react';

export function A11yToolbar() {
  const {
    state,
    dispatch,
    toggleTheme,
    resolvedTheme,
    setTextScale,
  } = useApp();

  return (
    <div className="flex flex-wrap items-center gap-2">
      <button
        type="button"
        aria-pressed={state.readingMode}
        onClick={() => dispatch({ type: 'SET_READING_MODE', value: !state.readingMode })}
        className={`rounded-xl px-3 py-1.5 text-xs font-medium border transition-colors ${
          state.readingMode
            ? 'bg-brand-500 text-white border-brand-500'
            : 'border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-800'
        }`}
        title="Mode lecture"
      >
        <EyeOff className="w-4 h-4 mr-1.5" /> Lecture épurée
      </button>
      <button
        type="button"
        onClick={() => setTextScale(state.textScale === 1 ? 1.15 : state.textScale === 1.15 ? 1.3 : 1)}
        className="rounded-xl px-3 py-1.5 text-xs font-medium border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
        title="Taille du texte"
      >
        <TextCursorInput className="w-4 h-4 mr-1.5" /> {Math.round(state.textScale * 100)}%
      </button>
      <button
        type="button"
        aria-pressed={state.dyslexiaFont}
        onClick={() => dispatch({ type: 'SET_DYSLEXIA', value: !state.dyslexiaFont })}
        className={`rounded-xl px-3 py-1.5 text-xs font-medium border transition-colors ${
          state.dyslexiaFont
            ? 'bg-brand-500 text-white border-brand-500'
            : 'border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-800'
        }`}
        title="Police dyslexique"
      >
        <Type className="w-4 h-4 mr-1.5" /> Dyslexie
      </button>
      <button
        type="button"
        onClick={toggleTheme}
        className="rounded-xl px-3 py-1.5 text-xs font-medium border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
        title={resolvedTheme === 'dark' ? 'Mode clair' : 'Mode sombre'}
      >
        {resolvedTheme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
      </button>
      <Ear className="w-4 h-4 text-gray-400 dark:text-gray-500 shrink-0" aria-hidden="true" />
    </div>
  );
}
