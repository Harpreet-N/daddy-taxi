/** Browser-Speicher kann gesperrt oder voll sein. Dann läuft die Seite einfach ohne Gedächtnis. */
/** „tab“ vergisst alles, sobald der Tab zugeht. */
type Scope = 'device' | 'tab';
const store = (scope: Scope) => (scope === 'tab' ? sessionStorage : localStorage);

export function load<T>(key: string, scope: Scope = 'device'): Partial<T> | null {
  try {
    const value: unknown = JSON.parse(store(scope).getItem(key) ?? 'null');
    return value && typeof value === 'object' ? (value as Partial<T>) : null;
  } catch {
    return null;
  }
}

export function save(key: string, value: unknown, scope: Scope = 'device') {
  try {
    store(scope).setItem(key, JSON.stringify(value));
  } catch {
    /* siehe oben */
  }
}

export function forget(key: string, scope: Scope = 'device') {
  try {
    store(scope).removeItem(key);
  } catch {
    /* siehe oben */
  }
}
