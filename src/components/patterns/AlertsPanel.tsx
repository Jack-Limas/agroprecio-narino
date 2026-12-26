'use client';

import { useMemo, useState, type FormEvent } from 'react';
import { evaluateAlerts } from '@/application/alerts/AlertEvaluator';
import type { ProductOverview } from '@/domain/entities/MarketOverview';
import type { AlertDirection } from '@/domain/entities/PriceAlert';
import type { PriceQuote } from '@/domain/entities/PriceQuote';
import { usePersistentStore } from '@/hooks/usePersistentStore';
import { formatCOP } from '@/lib/format';
import { alertStore } from '@/lib/userStores';

interface AlertsPanelProps {
  readonly products: readonly ProductOverview[];
  readonly quotes: readonly PriceQuote[];
}

const FIELD = 'rounded-lg border border-line bg-surface px-3 py-2 font-normal';

export function AlertsPanel({ products, quotes }: AlertsPanelProps) {
  const [alerts, setAlerts] = usePersistentStore(alertStore);
  const [selectedSlug, setSelectedSlug] = useState('');
  const [direction, setDirection] = useState<AlertDirection>('above');
  const [threshold, setThreshold] = useState('');

  const activeSlug = selectedSlug || products[0]?.productSlug || '';
  const triggered = useMemo(() => evaluateAlerts(alerts, quotes), [alerts, quotes]);
  const hits = new Map(triggered.map((item) => [item.alert.id, item.quote] as const));

  const handleAdd = (event: FormEvent) => {
    event.preventDefault();
    const product = products.find((item) => item.productSlug === activeSlug);
    const value = Number(threshold);
    if (!product || !Number.isFinite(value) || value <= 0) return;

    setAlerts([
      ...alerts,
      {
        id: String(Date.now()),
        productSlug: product.productSlug,
        productName: product.productName,
        emoji: product.emoji,
        unit: product.unit,
        direction,
        threshold: value,
      },
    ]);
    setThreshold('');
  };

  return (
    <section className="rounded-2xl border border-line bg-surface p-4">
      <h3 className="text-lg font-extrabold">Alertas de precio</h3>
      <p className="mt-1 text-sm text-muted">Se guardan en tu navegador y se evalúan con cada actualización.</p>

      {triggered.length > 0 && (
        <p className="mt-3 rounded-xl bg-up/15 p-3 text-sm font-semibold text-up">
          🔔 {triggered.length} alerta(s) activada(s) ahora mismo.
        </p>
      )}

      <form onSubmit={handleAdd} className="mt-4 grid gap-3 sm:grid-cols-2">
        <select
          value={activeSlug}
          onChange={(event) => setSelectedSlug(event.target.value)}
          aria-label="Producto"
          className={FIELD}
        >
          {products.map((product) => (
            <option key={product.productSlug} value={product.productSlug}>
              {product.emoji} {product.productName}
            </option>
          ))}
        </select>
        <select
          value={direction}
          onChange={(event) => setDirection(event.target.value as AlertDirection)}
          aria-label="Condición"
          className={FIELD}
        >
          <option value="above">Avísame si sube a…</option>
          <option value="below">Avísame si baja a…</option>
        </select>
        <input
          type="number"
          min={1}
          value={threshold}
          onChange={(event) => setThreshold(event.target.value)}
          placeholder="Precio en COP"
          aria-label="Precio umbral"
          className={FIELD}
        />
        <button
          type="submit"
          className="rounded-lg bg-brand px-4 py-2 font-semibold text-on-brand hover:bg-brand-strong"
        >
          Crear alerta
        </button>
      </form>

      {alerts.length > 0 && (
        <ul className="mt-4 space-y-2">
          {alerts.map((alert) => {
            const hit = hits.get(alert.id);
            return (
              <li
                key={alert.id}
                className={`flex items-start justify-between gap-3 rounded-xl border p-3 text-sm ${
                  hit ? 'border-up/50 bg-up/10' : 'border-line'
                }`}
              >
                <div>
                  <p className="font-semibold">
                    {alert.emoji} {alert.productName} {alert.direction === 'above' ? '≥' : '≤'}{' '}
                    {formatCOP(alert.threshold)} / {alert.unit}
                  </p>
                  <p className={`text-xs ${hit ? 'font-semibold text-up' : 'text-muted'}`}>
                    {hit
                      ? `¡Activada! ${hit.city} paga ${formatCOP(hit.pricePerUnit)}`
                      : 'Esperando que el precio llegue al umbral'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setAlerts(alerts.filter((item) => item.id !== alert.id))}
                  aria-label="Eliminar alerta"
                  className="text-muted hover:text-down"
                >
                  ✕
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}