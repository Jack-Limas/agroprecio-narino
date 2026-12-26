export interface SavedScenario {
  readonly id: string;
  readonly productName: string;
  readonly emoji: string;
  readonly unit: string;
  readonly quantity: number;
  readonly transportLabel: string;
  readonly bestCity: string;
  readonly bestNet: number;
  readonly savedAt: string;
}