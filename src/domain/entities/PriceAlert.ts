export type AlertDirection = 'above' | 'below';

export interface PriceAlert {
  readonly id: string;
  readonly productSlug: string;
  readonly productName: string;
  readonly emoji: string;
  readonly unit: string;
  readonly direction: AlertDirection;
  readonly threshold: number;
}