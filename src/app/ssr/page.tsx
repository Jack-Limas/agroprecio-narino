import { SORT_KEYS, SORT_LABELS } from '@/application/services/PriceSearchService';
import { KpiCard } from '@/components/ui/KpiCard';
import { PageHeader } from '@/components/ui/PageHeader';
import { Pagination } from '@/components/ui/Pagination';
import { PatternInfo } from '@/components/ui/PatternInfo';
import { PatternZone } from '@/components/ui/PatternZone';
import { PriceTable } from '@/components/ui/PriceTable';
import { priceService, searchService } from '@/lib/container';
import { formatCOP } from '@/lib/format';
import { parseSearchParams } from '@/lib/searchParams';

export const dynamic = 'force-dynamic';

type SearchParamsProp = Promise<Record<string, string | string[] | undefined>>;

const FIELD = 'rounded-lg border border-line bg-surface px-3 py-2 font-normal';

export default async function PricesPage({ searchParams }: { searchParams: SearchParamsProp }) {
  const params = parseSearchParams(await searchParams);

  const [result, markets, catalog] = await Promise.all([
    searchService.search(params),
    priceService.getMarkets(),
    priceService.getCatalog(),
  ]);
  const generatedAt = new Date().toISOString();

  return (
    <>
      <PageHeader
        title="Buscador de precios"
        subtitle="Filtra por ciudad y producto, ordena y navega entre páginas. Cada consulta se renderiza en el servidor."
      />
      <PatternInfo pattern="ssr" />

      <PatternZone pattern="ssr" label="Buscador" generatedAt={generatedAt} className="mt-8 space-y-6">
        <form
          method="get"
          className="flex flex-wrap items-end gap-4 rounded-2xl border border-line bg-surface p-4"
        >
          <label className="flex flex-col gap-1 text-sm font-semibold">
            Ciudad
            <select name="city" defaultValue={params.city ?? ''} className={FIELD}>
              <option value="">Todas</option>
              {markets.map((market) => (
                <option key={market.id} value={market.city}>
                  {market.city}
                </option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1 text-sm font-semibold">
            Producto
            <select name="product" defaultValue={params.productSlug ?? ''} className={FIELD}>
              <option value="">Todos</option>
              {catalog.map((product) => (
                <option key={product.id} value={product.slug}>
                  {product.emoji} {product.name}
                </option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1 text-sm font-semibold">
            Ordenar por
            <select name="sort" defaultValue={params.sort} className={FIELD}>
              {SORT_KEYS.map((key) => (
                <option key={key} value={key}>
                  {SORT_LABELS[key]}
                </option>
              ))}
            </select>
          </label>
          <button
            type="submit"
            className="rounded-lg bg-brand px-5 py-2 font-semibold text-on-brand hover:bg-brand-strong"
          >
            Buscar
          </button>
          <a href="/ssr" className="py-2 text-sm font-semibold text-muted hover:text-fg">
            Limpiar
          </a>
        </form>

        {result.stats && (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <KpiCard label="Precio más alto" value={formatCOP(result.stats.max)} hint={`por ${result.stats.unit}`} tone="up" />
            <KpiCard label="Precio más bajo" value={formatCOP(result.stats.min)} hint={`por ${result.stats.unit}`} tone="down" />
            <KpiCard label="Promedio" value={formatCOP(result.stats.average)} hint={`por ${result.stats.unit}`} />
            <KpiCard label="Diferencia entre plazas" value={formatCOP(result.stats.max - result.stats.min)} hint="Lo que ganas eligiendo bien" />
          </div>
        )}

        <div>
          <p className="mb-3 text-sm text-muted">{result.total} resultado(s)</p>
          <PriceTable quotes={result.quotes} />
          <Pagination
            basePath="/ssr"
            query={{ city: params.city, product: params.productSlug, sort: params.sort }}
            page={result.page}
            totalPages={result.totalPages}
          />
        </div>
      </PatternZone>
    </>
  );
}