export class PersistentStore<T> {
  private readonly listeners = new Set<() => void>();
  private cachedRaw: string | null | undefined = undefined;
  private cachedValue: T;

  constructor(
    private readonly key: string,
    private readonly fallback: T,
  ) {
    this.cachedValue = fallback;
  }

  readonly subscribe = (listener: () => void): (() => void) => {
    this.listeners.add(listener);
    const onStorage = (event: StorageEvent) => {
      if (event.key === this.key) listener();
    };
    window.addEventListener('storage', onStorage);
    return () => {
      this.listeners.delete(listener);
      window.removeEventListener('storage', onStorage);
    };
  };

  readonly getSnapshot = (): T => {
    let raw: string | null;
    try {
      raw = window.localStorage.getItem(this.key);
    } catch {
      return this.fallback;
    }
    if (raw !== this.cachedRaw) {
      this.cachedRaw = raw;
      try {
        this.cachedValue = raw === null ? this.fallback : (JSON.parse(raw) as T);
      } catch {
        this.cachedValue = this.fallback;
      }
    }
    return this.cachedValue;
  };

  readonly getServerSnapshot = (): T => this.fallback;

  readonly set = (value: T): void => {
    try {
      window.localStorage.setItem(this.key, JSON.stringify(value));
    } catch {
      // storage unavailable: data simply will not persist
    }
    this.listeners.forEach((listener) => listener());
  };
}