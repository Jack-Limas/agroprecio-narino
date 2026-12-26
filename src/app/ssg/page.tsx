import Link from 'next/link';
import { PageHeader } from '@/components/ui/PageHeader';
import { PatternInfo } from '@/components/ui/PatternInfo';
import { PatternZone } from '@/components/ui/PatternZone';
import { priceService } from '@/lib/container';

export const dynamic = 'force-static';

export default async function CatalogPage() {
  const catalog = await priceService.getCatalog();
  const generatedAt = new Date().toISOString();

  return (
    <>
      <PageHeader
        title="Productos y guías de cultivo"
        subtitle="Contenido estable: se genera una sola vez durante el build y se sirve desde la CDN."
      />
      <PatternInfo pattern="ssg" />

      <PatternZone pattern="ssg" label="Catálogo" generatedAt={generatedAt} className="mt-8">
        <div className="grid gap-4 sm:grid-cols-2">
          {catalog.map((product) => (
            <Link
              key={product.id}
              href={`/ssg/${product.slug}`}
              className="rounded-2xl border border-line bg-surface p-5 transition hover:-translate-y-0.5 hover:shadow-md"
            >
              <p className="text-3xl">{product.emoji}</p>
              <h2 className="mt-2 text-xl font-extrabold">{product.name}</h2>
              <p className="mt-1 text-sm text-muted">{product.description}</p>
              <p className="mt-2 text-xs text-muted">Altitud: {product.altitude}</p>
              <p className="mt-3 text-xs font-semibold text-brand">Ver guía de cultivo →</p>
            </Link>
          ))}
        </div>
      </PatternZone>
    </>
  );
}