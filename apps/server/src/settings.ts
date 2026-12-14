/**
 * @file   apps/server/src/settings.ts
 * @brief  The settings of this server: the catalogue's values, stored, and held for new shows.
 *
 * Responsibility: `SettingsStore` keeps one set of values (the database's `server_state` row
 *                 `settings`, ./db/state.ts, or memory). `CurrentSettings` loads them once on
 *                 start, checked against the catalogue (@sc/contracts): a value the catalogue no
 *                 longer accepts falls back to its default, a value it does not know yet takes the
 *                 default. Numbers above the catalogue's largest case count (it was lowered once,
 *                 D114) are clamped to it, so such a store keeps its other values. The show service reads `now()` at every creation (DECISIONS D25: a
 *                 change applies to new shows only).
 * Depends on:     @sc/contracts
 */
import { CASES_RANGE, DEFAULT_SETTINGS, SettingsSchema, type Settings } from '@sc/contracts';

export interface SettingsStore {
  read(): Promise<unknown>;
  write(settings: Settings): Promise<void>;
}

export function memorySettings(): SettingsStore {
  let stored: Settings | undefined;
  return {
    read: () => Promise.resolve(stored),
    write: (settings) => {
      stored = settings;
      return Promise.resolve();
    },
  };
}

/** Stored numbers above the largest case count, brought down to it (the prize list is cut). */
function clamped(values: Settings): Settings {
  const cases = Array.isArray(values.prizeArtifacts) ? values.prizeArtifacts : [];
  return {
    ...values,
    defaultCases: Math.min(values.defaultCases, CASES_RANGE.max),
    defaultWinners: Math.min(values.defaultWinners, CASES_RANGE.max, values.defaultCases),
    prizeArtifacts: cases.slice(0, CASES_RANGE.max),
  };
}

/** Stored values over the defaults, clamped and checked; the defaults when the result does not pass. */
export function settingsFrom(stored: unknown): Settings {
  if (typeof stored !== 'object' || stored === null) return DEFAULT_SETTINGS;
  const kept = stored as Partial<Settings>;
  // A value the store does not know yet takes the default, in the presentation as well.
  const presentation = { ...DEFAULT_SETTINGS.presentation, ...kept.presentation };
  const merged = clamped({ ...DEFAULT_SETTINGS, ...kept, presentation });
  const checked = SettingsSchema.safeParse(merged);
  return checked.success ? checked.data : DEFAULT_SETTINGS;
}

export class CurrentSettings {
  private constructor(
    private readonly store: SettingsStore,
    private value: Settings,
  ) {}

  static async load(store: SettingsStore): Promise<CurrentSettings> {
    return new CurrentSettings(store, settingsFrom(await store.read()));
  }

  readonly now = (): Settings => this.value;

  /** Stores and uses the values; the caller has checked them against the catalogue. */
  async replace(settings: Settings): Promise<void> {
    await this.store.write(settings);
    this.value = settings;
  }
}
