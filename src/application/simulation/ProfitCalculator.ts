import type { TransportCostStrategy } from '@/application/strategies/TransportCostStrategy';
import type { PriceQuote } from '@/domain/entities/PriceQuote';

export interface ProfitRow {
  readonly quote: PriceQuote;
  readonly gross: number;
  readonly cost: number;
  readonly net: number;
}

export class ProfitCalculator {
  constructor(private readonly transport: TransportCostStrategy) {}

  calculate(quotes: readonly PriceQuote[], quantity: number): ProfitRow[] {
    return quotes
      .map((quote) => {
        const gross = quote.pricePerUnit * quantity;
        const cost = this.transport.calculate(quote.distanceKm, quantity);
        return { quote, gross, cost, net: gross - cost };
      })
      .sort((a, b) => b.net - a.net);
  }
}