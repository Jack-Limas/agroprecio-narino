'use client';

import { useMemo, useState } from 'react';
import { ProfitCalculator, type ProfitRow } from '@/application/simulation/ProfitCalculator';
import {
  TRANSPORT_OPTIONS,
  createTransportStrategy,
  type TransportKind,
} from '@/application/strategies/TransportCostStrategy';
import { AlertsPanel } from '@/components/patterns/AlertsPanel';
import { ScenarioList } from '@/components/patterns/ScenarioList';
import { BarList } from '@/components/ui/BarList';
import { KpiCard } from '@/components/ui/KpiCard';
import { PageHeader } from '@/components/ui/PageHeader';
import { PatternInfo } from '@/components/ui/PatternInfo';
import { PatternZone } from '@/components/ui/PatternZone';
import { useOverview } from '@/hooks/useOverview';
import { usePersistentStore } from '@/hooks/usePersistentStore';
import { formatCOP } from '@/lib/format';
import { scenarioStore } from '@/lib/userStores';

const FIELD = 'rounded-lg border border-line bg-surface px-3 py-2 font-normal';

export function ProfitSimulator() {
  const { data, error } = useOverview();
  const [scenarios, setScenarios] = usePersistentStore(scenarioStore);
  const [selectedSlug, setSelectedSlug] = useState('');
  const [quantity, setQuantity] = useState(500);
  const [kind, setKind] = useState<TransportKind>('per-km');
  const [rate, setRate] = useState(TRANSPORT_OPTIONS[0].defaultRate);

  const products = data?.products ?? [];
  const activeSlug = selectedSlug || products[0]?.productSlug || '';
  const activeProduct = products.find((product) => product.productSlug === activeSlug);
  const activeOption = TRANSPORT_OPTIONS.find((option) => option.kind === kind) ?? TRANSPORT_OPTIONS[0];

  const results = useMemo<ProfitRow[]>(() => {
    if (!data) return [];
    const calculator = new ProfitCalculator(createTransportStrategy(kind, rate));
    return calculator.calculate(
      data.quotes.filter((quote) => quote.productSlug === activeSlug),
      quantity,
    );
  }, [data, activeSlug, kind, rate, quantity]);

  const best: ProfitRow | undefined = results[0];
  const worst: ProfitRow | undefined = results[results.length - 1];

  const handleKindChange = (next: TransportKind) => {
    setKind(next);
    const option = TRANSPORT_OPTIONS.find((item) => item.kind === next);
    if (option) setRate(option.defaultRate);
  };

  const saveScenario = () => {
    if (!best || !activeProduct) return;
    setScenarios(
      [
        {
          id: String(Date.now()),
          productName: activeProduct.productName,
          emoji: activeProduct.emoji,
          unit: activeProduct.unit,
          quantity,
          transportLabel: activeOption.label,
          bestCity: best.quote.city,
          bestNet: best.net,
          savedAt: new Date().toISOString(),
        },
        ...scenarios,
      ].slice(0, 6),
    );
  };

  return (
    <>
      <PageHeader
        title="Simulador de ganancias"
        subtitle="Descubre en qué plaza de Nariño te conviene vender tu cosecha, descontando el transporte."
      />
      <PatternInfo pattern="csr" />

      <PatternZone
        pattern="csr"
        label="Simulador"
        generatedAt={data?.generatedAt ?? null}
        className="mt-8 space-y-6"
      >
        {error && (
          <p className="rounded-2xl border border-down/40 bg-down/10 p-4 text-sm text-down">
            No se pudieron cargar los precios ({error}).
          </p>
        )}

        {!data && !error && (
          <p className="rounded-2xl border border-line bg-surface p-6 text-muted">
            Descargando precios desde /api/overview…
          </p>
        )}

        {data && (
          <>
            <div className="grid gap-4 rounded-2xl border border-line bg-surface p-4 sm:grid-cols-2 lg:grid-cols-4">
              <label className="flex flex-col gap-1 text-sm font-semibold">
                Producto
                <select value={activeSlug} onChange={(event) => setSelectedSlug(event.target.value)} className={FIELD}>
                  {products.map((product) => (
                    <option key={product.productSlug} value={product.productSlug}>
                      {product.emoji} {product.productName}
                    </option>
                  ))}
                </select>
              </label>
              <label className="flex flex-col gap-1 text-sm font-semibold">
                Cantidad ({activeProduct?.unit ?? ''})
                <input
                  type="number"
                  min={1}
                  value={quantity}
                  onChange={(event) => setQuantity(Math.max(1, Number(event.target.value) || 1))}
                  className={FIELD}
                />
              </label>
              <label className="flex flex-col gap-1 text-sm font-semibold">
                Costo de transporte
                <select
                  value={kind}
                  onChange={(event) => handleKindChange(event.target.value as TransportKind)}
                  className={FIELD}
                >
                  {TRANSPORT_OPTIONS.map((option) => (
                    <option key={option.kind} value={option.kind}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </label>
              <label className="flex flex-col gap-1 text-sm font-semibold">
                Tarifa ({activeOption.rateLabel})
                <input
                  type="number"
                  min={0}
                  value={rate}
                  onChange={(event) => setRate(Math.max(0, Number(event.target.value) || 0))}
                  className={FIELD}
                />
              </label>
            </div>

            {best && worst && (
              <div className="grid gap-4 sm:grid-cols-3">
                <KpiCard label="Mejor plaza" value={best.quote.city} hint={`${best.quote.distanceKm} km de Pasto`} tone="up" />
                <KpiCard label="Ganancia neta" value={formatCOP(best.net)} hint="Ingreso menos transporte" tone={best.net >= 0 ? 'up' : 'down'} />
                <KpiCard
                  label="Ventaja frente a la peor plaza"
                  value={formatCOP(best.net - worst.net)}
                  hint={`Peor opción: ${worst.quote.city}`}
                />
              </div>
            )}

            <div className="rounded-2xl border border-line bg-surface p-4">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <h3 className="text-lg font-extrabold">Ganancia neta por plaza</h3>
                <button
                  type="button"
                  onClick={saveScenario}
                  disabled={!best}
                  className="rounded-full bg-brand px-4 py-2 text-sm font-semibold text-on-brand hover:bg-brand-strong disabled:opacity-50"
                >
                  💾 Guardar escenario
                </button>
              </div>
              <BarList
                items={results.map((row, index) => ({
                  label: row.quote.city,
                  detail: `${row.quote.distanceKm} km`,
                  value: row.net,
                  valueLabel: formatCOP(row.net),
                  highlight: index === 0,
                }))}
              />
            </div>

            <div className="overflow-x-auto rounded-2xl border border-line bg-surface">
              <table className="w-full min-w-[620px] text-left text-sm">
                <thead className="bg-surface-2 text-muted">
                  <tr>
                    <th className="px-4 py-3">Mercado</th>
                    <th className="px-4 py-3 text-right">Precio</th>
                    <th className="px-4 py-3 text-right">Ingreso bruto</th>
                    <th className="px-4 py-3 text-right">Transporte</th>
                    <th className="px-4 py-3 text-right">Ganancia neta</th>
                  </tr>
                </thead>
                <tbody>
                  {results.map((row, index) => (
                    <tr
                      key={row.quote.city}
                      className={`border-t border-line ${index === 0 ? 'bg-up/10 font-semibold' : ''}`}
                    >
                      <td className="px-4 py-3">
                        {index === 0 ? '🏆 ' : ''}
                        {row.quote.city}
                      </td>
                      <td className="px-4 py-3 text-right">{formatCOP(row.quote.pricePerUnit)}</td>
                      <td className="px-4 py-3 text-right">{formatCOP(row.gross)}</td>
                      <td className="px-4 py-3 text-right">{formatCOP(row.cost)}</td>
                      <td className="px-4 py-3 text-right">{formatCOP(row.net)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="grid gap-6 lg:grid-cols-2">
              <ScenarioList
                scenarios={scenarios}
                onRemove={(id) => setScenarios(scenarios.filter((item) => item.id !== id))}
                onClear={() => setScenarios([])}
              />
              <AlertsPanel products={products} quotes={data.quotes} />
            </div>
          </>
        )}
      </PatternZone>
    </>
  );
}