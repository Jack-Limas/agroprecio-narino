'use client';

import { useWorkshopMode } from '@/hooks/useWorkshopMode';
import { getPattern, type PatternId } from '@/lib/patterns';

export function PatternInfo({ pattern }: { readonly pattern: PatternId }) {
  const [enabled] = useWorkshopMode();
  if (!enabled) return null;

  const info = getPattern(pattern);

  return (
    <aside className={`mb-2 rounded-2xl border p-4 text-sm ${info.accent}`}>
      <p className="font-extrabold">
        {info.label} · {info.title}
      </p>
      <p className="mt-2">
        <strong>Funcionamiento:</strong> {info.how}
      </p>
      <p className="mt-1">
        <strong>Ventaja:</strong> {info.advantage}
      </p>
      <p className="mt-1">
        <strong>Cuello de botella:</strong> {info.bottleneck}
      </p>
      <p className="mt-2 text-xs opacity-80">
        <strong>Cómo verificarlo:</strong> {info.verifyHint}
      </p>
    </aside>
  );
}