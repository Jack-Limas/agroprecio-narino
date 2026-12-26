import type { PriceAlert } from '@/domain/entities/PriceAlert';
import type { SavedScenario } from '@/domain/entities/SavedScenario';
import { PersistentStore } from '@/lib/PersistentStore';

const NO_ALERTS: readonly PriceAlert[] = [];
const NO_SCENARIOS: readonly SavedScenario[] = [];

export const alertStore = new PersistentStore<readonly PriceAlert[]>('agroprecio:alerts', NO_ALERTS);
export const scenarioStore = new PersistentStore<readonly SavedScenario[]>(
  'agroprecio:scenarios',
  NO_SCENARIOS,
);