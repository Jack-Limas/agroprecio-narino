import Link from 'next/link';

interface PaginationProps {
  readonly basePath: string;
  readonly query: Readonly<Record<string, string | undefined>>;
  readonly page: number;
  readonly totalPages: number;
}

export function Pagination({ basePath, query, page, totalPages }: PaginationProps) {
  if (totalPages <= 1) return null;

  const hrefFor = (target: number): string => {
    const params = new URLSearchParams();
    Object.entries(query).forEach(([key, value]) => {
      if (value) params.set(key, value);
    });
    params.set('page', String(target));
    return `${basePath}?${params.toString()}`;
  };

  const linkClass = 'rounded-full border border-line bg-surface px-4 py-2 font-semibold hover:bg-surface-2';
  const disabledClass = 'rounded-full border border-line px-4 py-2 font-semibold text-muted opacity-50';

  return (
    <nav aria-label="Paginación" className="mt-4 flex items-center justify-between text-sm">
      {page > 1 ? (
        <Link href={hrefFor(page - 1)} className={linkClass}>
          ← Anterior
        </Link>
      ) : (
        <span className={disabledClass}>← Anterior</span>
      )}
      <span className="text-muted">
        Página {page} de {totalPages}
      </span>
      {page < totalPages ? (
        <Link href={hrefFor(page + 1)} className={linkClass}>
          Siguiente →
        </Link>
      ) : (
        <span className={disabledClass}>Siguiente →</span>
      )}
    </nav>
  );
}