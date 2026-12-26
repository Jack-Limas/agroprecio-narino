import type { PriceService } from '@/application/services/PriceService';
import type { PriceQuote } from '@/domain/entities/PriceQuote';

export const SORT_KEYS = ['price-desc', 'price-asc', 'distance', 'name'] as const;
export type SortKey = (typeof SORT_KEYS)[number];

export const SORT_LABELS: Readonly<Record<SortKey, string>> = {
  'price-desc': 'Precio: mayor a menor',
  'price-asc': 'Precio: menor a mayor',
  distance: 'Distancia: más cerca primero',
  name: 'Producto (A–Z)',
};

export const PAGE_SIZE = 8;

export interface SearchParams {
  readonly city?: string;
  readonly productSlug?: string;
  readonly sort: SortKey;
  readonly page: number;
}

export interface SearchStats {
  readonly min: number;
  readonly max: number;
  readonly average: number;
  readonly unit: string;
}

export interface SearchResult {
  readonly quotes: PriceQuote[];
  readonly total: number;
  readonly page: number;
  readonly totalPages: number;
  readonly stats: SearchStats | null;
}

type Comparator = (a: PriceQuote, b: PriceQuote) => number;

const COMPARATORS: Readonly<Record<SortKey, Comparator>> = {
  'price-desc': (a, b) => b.pricePerUnit - a.pricePerUnit,
  'price-asc': (a, b) => a.pricePerUnit - b.pricePerUnit,
  distance: (a, b) => a.distanceKm - b.distanceKm || a.productName.localeCompare(b.productName),
  name: (a, b) => a.productName.localeCompare(b.productName) || b.pricePerUnit - a.pricePerUnit,
};

export class PriceSearchService {
  constructor(private readonly prices: PriceService) {}

  async search(params: SearchParams): Promise<SearchResult> {
    const all = await this.prices.getQuotes({ city: params.city, productSlug: params.productSlug });
    const sorted = [...all].sort(COMPARATORS[params.sort]);

    const totalPages = Math.max(1, Math.ceil(sorted.length / PAGE_SIZE));
    const page = Math.min(Math.max(1, params.page), totalPages);
    const start = (page - 1) * PAGE_SIZE;

    let stats: SearchStats | null = null;
    if (params.productSlug && sorted.length > 0) {
      const values = sorted.map((quote) => quote.pricePerUnit);
      stats = {
        min: Math.min(...values),
        max: Math.max(...values),
        average: Math.round(values.reduce((sum, value) => sum + value, 0) / values.length),
        unit: sorted[0].unit,
      };
    }

    return {
      quotes: sorted.slice(start, start + PAGE_SIZE),
      total: sorted.length,
      page,
      totalPages,
      stats,
    };
  }
}