import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ChangeBadge } from '@/components/ui/ChangeBadge';
import { KpiCard } from '@/components/ui/KpiCard';
import { PatternInfo } from '@/components/ui/PatternInfo';
import { PatternZone } from '@/components/ui/PatternZone';
import { marketReportService, priceService } from '@/lib/container';
import { formatCOP } from '@/lib/format';

export const revalidate = 30;
export const dynamicParams = false;

type Props = { params: Promise<{ id: string }> };

export async function generateStaticParams() {
  const markets = await priceService.getMarkets();
  return markets.map((market) => ({ id: market.id }));
}

export default async function MarketPage({ params }: Props) {
  const { id } = await params;
  const report = await marketReportService.getById(id);
  if (!report) notFound();

  const generatedAt = new Date().toISOString();

  return (
    <>
      <Link href="/isr" className="text-sm font-semibold text-brand hover:underline">
        ← Volver al boletín
      </Link>
      <h1 className="mt-3 text-3xl font-extrabold">📍 {report.market.name}</h1>
      <p className="mt-1 mb-6 text-muted">
        {report.market.city} · {report.market.distanceKm} km de Pasto
      </p>
      <PatternInfo pattern="isr" />

      <PatternZone pattern="isr" label={report.market.city} generatedAt={generatedAt} className="mt-8 space-y-6">
        <div className="grid gap-4 sm:grid-cols-3">
          <KpiCard label="Productos monitoreados" value={String(report.lines.length)} />
          <KpiCard
            label="Mejor plaza en"
            value={`${report.bestCount} producto(s)`}
            tone={report.bestCount > 0 ? 'up' : 'neutral'}
          />
          <KpiCard label="Distancia" value={`${report.market.distanceKm} km`} hint="Desde Pasto" />
        </div>

        <div className="overflow-x-auto rounded-2xl border border-line bg-surface">
          <table className="w-full min-w-[560px] text-left text-sm">
            <thead className="bg-surface-2 text-muted">
              <tr>
                <th className="px-4 py-3">Producto</th>
                <th className="px-4 py-3 text-right">Precio aquí</th>
                <th className="px-4 py-3 text-right">Promedio</th>
                <th className="px-4 py-3 text-right">Diferencia</th>
              </tr>
            </thead>
            <tbody>
              {report.lines.map((line) => (
                <tr key={line.quote.productSlug} className="border-t border-line">
                  <td className="px-4 py-3 font-semibold">
                    {line.quote.emoji} {line.quote.productName}
                    {line.isBest && <span className="ml-2 text-xs text-up">🏆 mejor plaza</span>}
                  </td>
                  <td className="px-4 py-3 text-right font-semibold">
                    {formatCOP(line.quote.pricePerUnit)} / {line.quote.unit}
                  </td>
                  <td className="px-4 py-3 text-right text-muted">{formatCOP(line.departmentAverage)}</td>
                  <td className="px-4 py-3 text-right">
                    <ChangeBadge value={line.diffPct} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </PatternZone>
    </>
  );
}