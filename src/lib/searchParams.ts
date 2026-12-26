import { SORT_KEYS, type SearchParams, type SortKey } from '@/application/services/PriceSearchService';

type RawParams = Record<string, string | string[] | undefined>;

function first(value: string | string[] | undefined): string | undefined {
  const raw = Array.isArray(value) ? value[0] : value;
  return raw ? raw : undefined;
}

export function parseSearchParams(raw: RawParams): SearchParams {
  const sort = first(raw.sort);
  const page = Number.parseInt(first(raw.page) ?? '1', 10);

  return {
    city: first(raw.city),
    productSlug: first(raw.product),
    sort: SORT_KEYS.includes(sort as SortKey) ? (sort as SortKey) : 'price-desc',
    page: Number.isFinite(page) && page > 0 ? page : 1,
  };
}