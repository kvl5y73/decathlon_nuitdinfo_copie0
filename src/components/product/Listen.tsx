import { useCallback, useEffect, useRef, useState } from 'react';
import { useApp } from '../../store/appContext';
import { Play, Pause } from 'lucide-react';

export function Listen({ text }: { text: string }) {
  const { state } = useApp();
  if (state.readingMode) return null;
  const [speaking, setSpeaking] = useState(false);
  const supported = typeof window !== 'undefined' && 'speechSynthesis' in window;
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  useEffect(() => {
    if (!supported) return;
    const onEnd = () => setSpeaking(false);
    window.speechSynthesis.addEventListener('end', onEnd);
    return () => window.speechSynthesis.removeEventListener('end', onEnd);
  }, [supported]);

  const speak = useCallback(() => {
    if (!supported) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'fr-FR';
    u.rate = 0.95;
    const voices = window.speechSynthesis.getVoices();
    const fr = voices.find((v) => v.lang.startsWith('fr'));
    if (fr) u.voice = fr;
    utteranceRef.current = u;
    u.onend = () => setSpeaking(false);
    u.onerror = () => setSpeaking(false);
    window.speechSynthesis.speak(u);
    setSpeaking(true);
  }, [text, supported]);

  const stop = useCallback(() => {
    if (!supported) return;
    window.speechSynthesis.cancel();
    setSpeaking(false);
  }, [supported]);

  return (
    <button
      type="button"
      disabled={!supported || !text.trim()}
      onClick={speaking ? stop : speak}
      className="inline-flex items-center gap-2 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 px-3 py-1.5 text-xs font-medium text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors disabled:opacity-40 disabled:pointer-events-none"
      aria-pressed={speaking}
      aria-label={speaking ? 'Arrêter la lecture' : 'Écouter la description'}
    >
      {speaking ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
      <span>{speaking ? 'Arrêter' : 'Écouter'}</span>
      {!supported && (
        <span className="ml-auto text-[10px] text-red-500">Non supporté</span>
      )}
    </button>
  );
}
