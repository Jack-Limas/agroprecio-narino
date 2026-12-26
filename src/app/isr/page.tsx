import Link from 'next/link';
import { PageHeader } from '@/components/ui/PageHeader';
import { PatternInfo } from '@/components/ui/PatternInfo';
import { PatternZone } from '@/components/ui/PatternZone';
import { RegenerateButton } from '@/components/ui/RegenerateButton';
import { marketReportService, priceService } from '@/lib/container';
import { formatCOP } from '@/lib/format';

export const revalidate = 30;

export default async function BulletinPage() {
  const [bulletin, reports] = await Promise.all([priceService.getBulletin(), marketReportService.getAll()]);
  const generatedAt = new Date().toISOString();

  return (
    <>
      <PageHeader
        title="Boletín de precios"
        subtitle="Mejor y peor plaza por producto. La página se regenera en segundo plano cada 30 segundos."
      />
      <PatternInfo pattern="isr" />

      <PatternZone pattern="isr" label="Boletín" generatedAt={generatedAt} className="mt-8 space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-muted">
            Revalidación por tiempo (30 s) y bajo demanda con el botón.
          </p>
          <RegenerateButton />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          {bulletin.map(({ product, best, lowest, average }) => (
            <article key={product.id} className="rounded-2xl border border-line bg-surface p-5">
              <h2 className="text-xl font-extrabold">
                {product.emoji} {product.name}
              </h2>
              <dl className="mt-3 space-y-2 text-sm">
                <div>
                  <dt className="font-semibold text-up">🏆 Mejor precio para vender</dt>
                  <dd>
                    {best.city}: {formatCOP(best.pricePerUnit)} / {product.unit}
                  </dd>
                </div>
                <div>
                  <dt className="font-semibold text-down">Precio más bajo</dt>
                  <dd>
                    {lowest.city}: {formatCOP(lowest.pricePerUnit)} / {product.unit}
                  </dd>
                </div>
                <div>
                  <dt className="font-semibold">Promedio departamental</dt>
                  <dd>
                    {formatCOP(average)} / {product.unit}
                  </dd>
                </div>
              </dl>
            </article>
          ))}
        </div>

        <section>
          <h2 className="mb-3 text-xl font-extrabold">Plazas de mercado</h2>
          <div className="overflow-x-auto rounded-2xl border border-line bg-surface">
            <table className="w-full min-w-[480px] text-left text-sm">
              <thead className="bg-surface-2 text-muted">
                <tr>
                  <th className="px-4 py-3">Plaza</th>
                  <th className="px-4 py-3 text-right">Distancia</th>
                  <th className="px-4 py-3 text-right">Mejor precio en</th>
                  <th className="px-4 py-3 text-right">Detalle</th>
                </tr>
              </thead>
              <tbody>
                {reports.map(({ market, bestCount }) => (
                  <tr key={market.id} className="border-t border-line">
                    <td className="px-4 py-3 font-semibold">{market.name}</td>
                    <td className="px-4 py-3 text-right text-muted">{market.distanceKm} km</td>
                    <td className="px-4 py-3 text-right">{bestCount} producto(s)</td>
                    <td className="px-4 py-3 text-right">
                      <Link href={`/isr/mercados/${market.id}`} className="font-semibold text-brand hover:underline">
                        Ver plaza →
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </PatternZone>
    </>
  );
}