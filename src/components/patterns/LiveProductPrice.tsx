'use client';

import { useEffect, useState } from 'react';
import { BarList } from '@/components/ui/BarList';
import { PatternZone } from '@/components/ui/PatternZone';
import type { PriceQuote } from '@/domain/entities/PriceQuote';
import { formatCOP } from '@/lib/format';

interface PricesResponse {
  readonly generatedAt: string;
  readonly quotes: PriceQuote[];
}

export function LiveProductPrice({ slug, unit }: { readonly slug: string; readonly unit: string }) {
  const [data, setData] = useState<PricesResponse | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;
    fetch('/api/prices', { cache: 'no-store' })
      .then((response) => {
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        return response.json() as Promise<PricesResponse>;
      })
      .then((json) => {
        if (!cancelled) setData(json);
      })
      .catch(() => {
        if (!cancelled) setFailed(true);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const quotes = (data?.quotes ?? [])
    .filter((quote) => quote.productSlug === slug)
    .sort((a, b) => b.pricePerUnit - a.pricePerUnit);

  return (
    <PatternZone pattern="csr" label="Precio actual" generatedAt={data?.generatedAt ?? null} className="mt-10">
      <section className="rounded-2xl border border-line bg-surface p-5">
        <h2 className="text-lg font-extrabold">Precio actual por plaza</h2>
        <p className="mb-4 text-sm text-muted">
          La guía es estática; este bloque se pide desde el navegador cuando la página ya cargó.
        </p>
        {failed && <p className="text-sm text-down">No se pudo cargar el precio actual.</p>}
        {!data && !failed && <p className="text-sm text-muted">Consultando precios…</p>}
        {quotes.length > 0 && (
          <BarList
            items={quotes.map((quote, index) => ({
              label: quote.city,
              value: quote.pricePerUnit,
              valueLabel: `${formatCOP(quote.pricePerUnit)} / ${unit}`,
              highlight: index === 0,
            }))}
          />
        )}
      </section>
    </PatternZone>
  );
}