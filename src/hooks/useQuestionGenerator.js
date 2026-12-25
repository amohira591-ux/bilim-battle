'use client';
import { useCallback, useRef, useState } from 'react';
import { AI_BATCH_SIZE } from '@/lib/constants';
import { api } from '@/services/http';

const withId = (q, source) => ({ ...q, id: crypto.randomUUID(), approved: true, source });

/** AI savollarini kichik to'plamlarda so'raydi: har bir so'rov serverless chegarasiga sig'adi */
export function useQuestionGenerator() {
  const [drafts, setDrafts] = useState([]);
  const [progress, setProgress] = useState(null); // {done, total}
  const [error, setError] = useState('');
  const [request, setRequest] = useState(null); // oxirgi so'rov: qayta yaratish uchun
  const [regenerating, setRegenerating] = useState(null);
  const abort = useRef(null);

  const generate = useCallback(async (values, existing) => {
    const controller = new AbortController();
    abort.current = controller;
    setError('');
    setRequest(values);
    setProgress({ done: 0, total: values.count });
    const seen = existing.map((q) => q.question);
    let done = 0;
    try {
      while (done < values.count) {
        const count = Math.min(AI_BATCH_SIZE, values.count - done);
        const { questions } = await api('/api/ai/generate', { body: { ...values, count, exclude: seen.slice(-200) }, signal: controller.signal });
        done += questions.length;
        seen.push(...questions.map((q) => q.question));
        setDrafts((list) => [...list, ...questions.map((q) => withId(q, 'ai'))]);
        setProgress({ done, total: values.count });
      }
    } catch (e) {
      // Shu paytgacha tayyor bo'lgan savollar saqlanib qoladi
      if (e.name !== 'AbortError') setError(done > 0 ? `${e.message} ${done} ta savol tayyor, qolganini qayta so'rashingiz mumkin.` : e.message);
    } finally {
      setProgress(null);
    }
  }, []);

  const regenerate = useCallback(async (draft, all) => {
    setRegenerating(draft.id);
    try {
      const { questions: [next] } = await api('/api/ai/generate', { body: { ...request, difficulty: draft.difficulty, count: 1, exclude: all.map((q) => q.question).slice(-200) } });
      setDrafts((list) => list.map((q) => (q.id === draft.id ? withId(next, 'ai') : q)));
    } finally {
      setRegenerating(null);
    }
  }, [request]);

  return {
    drafts, progress, error, regenerating, canRegenerate: Boolean(request), generate, regenerate,
    cancel: () => abort.current?.abort(),
    add: (q) => setDrafts((list) => [...list, withId(q, 'manual')]),
    update: (id, patch) => setDrafts((list) => list.map((q) => (q.id === id ? { ...q, ...patch } : q))),
    remove: (id) => setDrafts((list) => list.filter((q) => q.id !== id)),
    approveAll: (approved) => setDrafts((list) => list.map((q) => ({ ...q, approved }))),
    clear: () => setDrafts([]),
  };
}
