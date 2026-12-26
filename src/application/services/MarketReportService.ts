import type { PriceService } from '@/application/services/PriceService';
import type { Market } from '@/domain/entities/Market';
import type { PriceQuote } from '@/domain/entities/PriceQuote';

export interface MarketProductLine {
  readonly quote: PriceQuote;
  readonly departmentAverage: number;
  readonly diffPct: number;
  readonly isBest: boolean;
}

export interface MarketReport {
  readonly market: Market;
  readonly lines: readonly MarketProductLine[];
  readonly bestCount: number;
}

export class MarketReportService {
  constructor(private readonly prices: PriceService) {}

  async getAll(): Promise<MarketReport[]> {
    const [markets, quotes] = await Promise.all([this.prices.getMarkets(), this.prices.getQuotes()]);

    const stats = new Map<string, { average: number; max: number }>();
    new Set(quotes.map((quote) => quote.productSlug)).forEach((slug) => {
      const values = quotes.filter((quote) => quote.productSlug === slug).map((quote) => quote.pricePerUnit);
      stats.set(slug, {
        average: values.reduce((sum, value) => sum + value, 0) / values.length,
        max: Math.max(...values),
      });
    });

    return [...markets]
      .sort((a, b) => a.distanceKm - b.distanceKm)
      .map((market) => {
        const lines = quotes
          .filter((quote) => quote.city === market.city)
          .map((quote): MarketProductLine => {
            const entry = stats.get(quote.productSlug);
            const average = entry?.average ?? quote.pricePerUnit;
            return {
              quote,
              departmentAverage: Math.round(average),
              diffPct: average > 0 ? ((quote.pricePerUnit - average) / average) * 100 : 0,
              isBest: quote.pricePerUnit === entry?.max,
            };
          });
        return { market, lines, bestCount: lines.filter((line) => line.isBest).length };
      });
  }

  async getById(id: string): Promise<MarketReport | null> {
    const all = await this.getAll();
    return all.find((report) => report.market.id === id) ?? null;
  }
}