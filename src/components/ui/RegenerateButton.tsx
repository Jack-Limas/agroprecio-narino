'use client';

import { useTransition } from 'react';
import { regenerateBulletin } from '@/app/isr/actions';

export function RegenerateButton() {
  const [pending, startTransition] = useTransition();

  return (
    <button
      type="button"
      disabled={pending}
      onClick={() =>
        startTransition(async () => {
          await regenerateBulletin();
        })
      }
      className="rounded-full border border-line bg-surface px-4 py-2 text-sm font-semibold hover:bg-surface-2 disabled:opacity-50"
    >
      {pending ? 'Regenerando…' : '⟳ Regenerar ahora'}
    </button>
  );
}