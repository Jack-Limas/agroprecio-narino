import type { SavedScenario } from '@/domain/entities/SavedScenario';
import { formatCOP, formatDateTime } from '@/lib/format';

interface ScenarioListProps {
  readonly scenarios: readonly SavedScenario[];
  readonly onRemove: (id: string) => void;
  readonly onClear: () => void;
}

export function ScenarioList({ scenarios, onRemove, onClear }: ScenarioListProps) {
  return (
    <section className="rounded-2xl border border-line bg-surface p-4">
      <div className="flex items-center justify-between gap-3">
        <h3 className="text-lg font-extrabold">Escenarios guardados</h3>
        {scenarios.length > 0 && (
          <button type="button" onClick={onClear} className="text-xs font-semibold text-muted hover:text-down">
            Borrar todos
          </button>
        )}
      </div>

      {scenarios.length === 0 ? (
        <p className="mt-3 text-sm text-muted">
          Aún no guardas escenarios. Pulsa «Guardar escenario» para comparar decisiones más tarde.
        </p>
      ) : (
        <ul className="mt-3 space-y-3">
          {scenarios.map((scenario) => (
            <li key={scenario.id} className="rounded-xl border border-line p-3 text-sm">
              <div className="flex items-start justify-between gap-3">
                <p className="font-semibold">
                  {scenario.emoji} {scenario.quantity} {scenario.unit} de {scenario.productName}
                </p>
                <button
                  type="button"
                  onClick={() => onRemove(scenario.id)}
                  aria-label="Eliminar escenario"
                  className="text-muted hover:text-down"
                >
                  ✕
                </button>
              </div>
              <p className="mt-1 text-muted">
                Vender en <strong className="text-fg">{scenario.bestCity}</strong> deja{' '}
                <strong className="text-up">{formatCOP(scenario.bestNet)}</strong>
              </p>
              <p className="mt-1 text-xs text-muted">
                {scenario.transportLabel} · {formatDateTime(scenario.savedAt)}
              </p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}