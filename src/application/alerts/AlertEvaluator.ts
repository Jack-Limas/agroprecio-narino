import type { PriceAlert } from '@/domain/entities/PriceAlert';
import type { PriceQuote } from '@/domain/entities/PriceQuote';

export interface TriggeredAlert {
  readonly alert: PriceAlert;
  readonly quote: PriceQuote;
}

export function evaluateAlerts(
  alerts: readonly PriceAlert[],
  quotes: readonly PriceQuote[],
): TriggeredAlert[] {
  return alerts.flatMap((alert): TriggeredAlert[] => {
    const list = quotes.filter((quote) => quote.productSlug === alert.productSlug);
    if (list.length === 0) return [];

    const sorted = [...list].sort((a, b) => b.pricePerUnit - a.pricePerUnit);
    const quote = alert.direction === 'above' ? sorted[0] : sorted[sorted.length - 1];
    const hit =
      alert.direction === 'above'
        ? quote.pricePerUnit >= alert.threshold
        : quote.pricePerUnit <= alert.threshold;

    return hit ? [{ alert, quote }] : [];
  });
}