export interface BarItem {
  readonly label: string;
  readonly value: number;
  readonly valueLabel: string;
  readonly detail?: string;
  readonly highlight?: boolean;
}

export function BarList({ items }: { readonly items: readonly BarItem[] }) {
  const max = Math.max(...items.map((item) => item.value), 1);

  return (
    <ul className="space-y-3">
      {items.map((item) => {
        const width = (Math.max(0, item.value) / max) * 100;
        return (
          <li key={item.label}>
            <div className="flex items-baseline justify-between gap-3 text-sm">
              <span className="font-semibold">
                {item.highlight ? '🏆 ' : ''}
                {item.label}
                {item.detail && <span className="ml-1 text-xs font-normal text-muted">{item.detail}</span>}
              </span>
              <span className={`font-bold ${item.value < 0 ? 'text-down' : ''}`}>{item.valueLabel}</span>
            </div>
            <div className="mt-1 h-2.5 overflow-hidden rounded-full bg-surface-2">
              <div
                className={`h-full rounded-full ${item.highlight ? 'bg-brand' : 'bg-muted/50'}`}
                style={{ width: `${width}%` }}
              />
            </div>
          </li>
        );
      })}
    </ul>
  );
}