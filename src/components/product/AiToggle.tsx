import { useCallback, useEffect, useRef, useState } from 'react';
import { useApp } from '../../store/appContext';

const CACHE_KEY = 'caméléon:ai-cache';

interface CacheEntry {
  prompt: string;
  text: string;
  ts: number;
}

export function AiToggle({ product }: { product: { description: string; catchline: string } }) {
  const { state, dispatch } = useApp();
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
  const cacheRef = useRef<Record<string, CacheEntry>>({});

  useEffect(() => {
    try {
      const raw = localStorage.getItem(CACHE_KEY);
      if (raw) cacheRef.current = JSON.parse(raw);
    } catch {}
  }, []);

  const cached = useCallback((key: string) => {
    const e = cacheRef.current[key];
    if (e && Date.now() - e.ts < 7 * 24 * 60 * 60 * 1000) return e.text;
    return null;
  }, []);

  const save = useCallback((key: string, value: string) => {
    cacheRef.current[key] = { prompt: key, text: value, ts: Date.now() };
    try { localStorage.setItem(CACHE_KEY, JSON.stringify(cacheRef.current)); } catch {}
  }, []);

  const rewrite = useCallback(async (mode: 'beginner' | 'expert') => {
    const key = `${mode}:${product.description.slice(0, 60)}`;
    const hit = cached(key);
    if (hit) {
      setText(hit);
      setError(false);
      return;
    }
    setLoading(true);
    setError(false);
    try {
      const result = await callLLM(mode, product);
      setText(result);
      save(key, result);
    } catch {
      setText(fallbackText(mode, product));
      setError(true);
    } finally {
      setLoading(false);
    }
  }, [product, cached, save]);

  useEffect(() => {
    if (state.aiMode !== 'off') rewrite(state.aiMode);
    else setText('');
  }, [state.aiMode, rewrite]);

  if (state.aiMode === 'off') return null;

  return (
    <section className="mt-8">
      <div className="flex items-center gap-2 mb-3">
        <label className="text-xs font-semibold text-gray-600 dark:text-gray-400">
          Description :
        </label>
        <button
          type="button"
          onClick={() => dispatch({ type: 'SET_AI_MODE', mode: 'beginner' })}
          className={`px-2.5 py-1 rounded text-xs font-medium transition-colors ${
            state.aiMode === 'beginner'
              ? 'bg-brand-500 text-white'
              : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
          }`}
        >
          Débutant
        </button>
        <button
          type="button"
          onClick={() => dispatch({ type: 'SET_AI_MODE', mode: 'expert' })}
          className={`px-2.5 py-1 rounded text-xs font-medium transition-colors ${
            state.aiMode === 'expert'
              ? 'bg-brand-500 text-white'
              : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
          }`}
        >
          Expert
        </button>
      </div>
      <div className="rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900/50 p-4 shadow-sm">
        {loading ? (
          <p className="text-xs text-gray-500 italic">Réécriture en cours…</p>
        ) : error ? (
          <p className="text-xs text-gray-500 italic">Service indisponible — version statique affichée.</p>
        ) : null}
        <div className="prose-sm text-sm text-gray-700 dark:text-gray-300 leading-relaxed whitespace-pre-line">
          {text || fallbackText(state.aiMode, product)}
        </div>
        <p className="text-[10px] text-gray-400 mt-2">
          {state.aiMode === 'beginner'
            ? 'Langage simplifié, bénéfices concrets.'
            : 'Fiche technique complète pour utilisateurs avertis.'}
          {error ? ' (fallback statique)' : ''}
        </p>
      </div>
    </section>
  );
}

async function callLLM(mode: 'beginner' | 'expert', product: { description: string; catchline: string }): Promise<string> {
  const endpoint = import.meta.env.VITE_LLM_ENDPOINT;
  const key = import.meta.env.VITE_LLM_KEY;
  if (!endpoint || !key) throw new Error('no LLM configured');

  const system =
    mode === 'beginner'
      ? 'Tu es un conseiller Decathlon. Réécris cette description de produit en langage simple : bénéfices concrets, phrases courtes, aucun jargon technique. Max 80 mots, français.'
      : 'Tu es un expert produit Decathlon. Réécris cette description en fiche technique complète : matériaux, technologies, normes, usages avancés. Ton professionnel, français.';

  const res = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${key}` },
    body: JSON.stringify({
      model: 'gpt-3.5-turbo',
      messages: [
        { role: 'system', content: system },
        { role: 'user', content: product.catchline + '\n\n' + product.description },
      ],
      temperature: 0.4,
      max_tokens: 300,
    }),
    signal: AbortSignal.timeout(8000),
  });
  if (!res.ok) throw new Error(`LLM ${res.status}`);
  const data = await res.json();
  return data.choices?.[0]?.message?.content?.trim() || '';
}

function fallbackText(mode: 'beginner' | 'expert', p: { catchline: string; description: string }): string {
  const strip = (html: string) => html.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
  const body = strip(p.description);
  if (mode === 'beginner') {
    return `${p.catchline}\n\n${body.slice(0, 200)}... C'est le produit idéal pour commencer en toute confiance.`;
  }
  return `Détails techniques :\n\n${body}\n\nRéférence constructeur. Garantie constructeur incluse.`;
}
