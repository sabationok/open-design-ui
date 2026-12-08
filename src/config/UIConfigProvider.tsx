import { createContext, useCallback, useContext, useEffect, useMemo, useState, useSyncExternalStore, type ReactNode } from 'react';

export type Presentation = 'native' | 'lib' | 'sheet';
export type PresentationWidth = 'desktop' | 'phone';
export type PresentationChoice = Presentation | Partial<Record<PresentationWidth, Presentation>>;
export type PresentationKey = 'menu' | 'contextMenu' | 'select' | 'searchSelect';
export interface UIConfig {
  presentation?: Partial<Record<PresentationKey, PresentationChoice>>;
}

export interface UIConfigProviderProps {
  config?: UIConfig;
  storageKey?: string;
  children: ReactNode;
}

export interface UIConfigApi {
  presentation: Record<PresentationKey, Record<PresentationWidth, Presentation>>;
  setPresentation: (key: PresentationKey, choice: PresentationChoice) => void;
  resetPresentation: (key?: PresentationKey) => void;
}

type Preferences = NonNullable<UIConfig['presentation']>;

export const PRESENTATION_DEFAULTS = {
  menu: 'lib',
  contextMenu: 'lib',
  select: 'native',
  searchSelect: 'lib',
} as const satisfies Record<PresentationKey, Presentation>;

export const PRESENTATION_VALUES = {
  menu: ['native', 'lib', 'sheet'],
  contextMenu: ['native', 'lib', 'sheet'],
  select: ['native', 'lib', 'sheet'],
  searchSelect: ['lib', 'sheet'],
} as const satisfies Record<PresentationKey, readonly Presentation[]>;

const keys = Object.keys(PRESENTATION_DEFAULTS) as PresentationKey[];
const widths = ['desktop', 'phone'] as const;
const expand = (choice?: PresentationChoice) =>
  typeof choice === 'string' ? { desktop: choice, phone: choice } : choice;

declare const process: { env: { NODE_ENV?: string } };
const isProduction = (() => {
  try {
    return process.env.NODE_ENV === 'production';
  } catch {
    return false;
  }
})();
const warned = new Set<string>();

function resolve(key: PresentationKey, choice?: Presentation) {
  if (choice === undefined) return PRESENTATION_DEFAULTS[key];
  const values: readonly Presentation[] = PRESENTATION_VALUES[key];
  if (values.includes(choice)) return choice;
  const warning = `${key}:${choice}`;
  if (!isProduction && !warned.has(warning)) {
    warned.add(warning);
    console.warn(`[@open_design/ui] ${key} does not support presentation "${choice}". Using "${PRESENTATION_DEFAULTS[key]}".`);
  }
  return PRESENTATION_DEFAULTS[key];
}

type ConfiguredPresentation = Record<PresentationKey, Partial<Record<PresentationWidth, Presentation>>>;

function configuredPresentation(preferences?: Preferences, config?: Preferences): ConfiguredPresentation {
  return Object.fromEntries(keys.map((key) => {
    const user = expand(preferences?.[key]);
    const app = expand(config?.[key]);
    return [key, { desktop: user?.desktop ?? app?.desktop, phone: user?.phone ?? app?.phone }];
  })) as ConfiguredPresentation;
}

function resolveMap(configured: ConfiguredPresentation): UIConfigApi['presentation'] {
  return Object.fromEntries(keys.map((key) => [
    key, Object.fromEntries(widths.map((width) => [width, resolve(key, configured[key][width])])),
  ])) as UIConfigApi['presentation'];
}

function readPreferences(storageKey: string): Preferences {
  try {
    const raw = JSON.parse(window.localStorage.getItem(storageKey) ?? '{}') as Preferences | null;
    const preferences: Preferences = {};
    for (const key of keys) {
      const choice = expand(raw?.[key]);
      for (const width of widths) {
        const value = choice?.[width];
        if (value === 'native' || value === 'lib' || value === 'sheet') {
          preferences[key] = { ...expand(preferences[key]), [width]: value };
        }
      }
    }
    return preferences;
  } catch {
    return {};
  }
}

const empty: Preferences = {};
const noop = () => {};
const defaultConfigured = configuredPresentation();
const UIConfigContext = createContext<{ api: UIConfigApi; configured: ConfiguredPresentation }>({
  configured: defaultConfigured,
  api: {
    presentation: resolveMap(defaultConfigured),
    setPresentation: noop,
    resetPresentation: noop,
  },
});

export function UIConfigProvider({ config, storageKey, children }: UIConfigProviderProps) {
  const [state, setState] = useState<{ key?: string; preferences: Preferences }>({ preferences: empty });

  useEffect(() => {
    if (storageKey != null) {
      setState((current) => current.key === storageKey ? current : {
        key: storageKey,
        preferences: readPreferences(storageKey),
      });
    }
  }, [storageKey]);

  useEffect(() => {
    if (storageKey == null || state.key !== storageKey) return;
    try {
      if (Object.keys(state.preferences).length) {
        window.localStorage.setItem(storageKey, JSON.stringify(state.preferences));
      } else {
        window.localStorage.removeItem(storageKey);
      }
    } catch {
      // The provider stays usable when storage is unavailable.
    }
  }, [state, storageKey]);

  const update = useCallback((change: (previous: Preferences) => Preferences) => {
    setState((current) => ({
      key: storageKey,
      preferences: change(current.key === storageKey ? current.preferences :
        storageKey == null ? empty : readPreferences(storageKey)),
    }));
  }, [storageKey]);

  const setPresentation = useCallback<UIConfigApi['setPresentation']>((key, choice) => {
    update((previous) => ({ ...previous, [key]: { ...expand(previous[key]), ...expand(choice) } }));
  }, [update]);

  const resetPresentation = useCallback<UIConfigApi['resetPresentation']>((key) => {
    update((previous) => {
      if (!key) return empty;
      const next = { ...previous };
      delete next[key];
      return next;
    });
  }, [update]);

  const preferences = state.key === storageKey ? state.preferences : empty;
  const value = useMemo(() => {
    const configured = configuredPresentation(preferences, config?.presentation);
    return {
      configured,
      api: { presentation: resolveMap(configured), setPresentation, resetPresentation },
    };
  }, [preferences, config?.presentation, setPresentation, resetPresentation]);

  return <UIConfigContext.Provider value={value}>{children}</UIConfigContext.Provider>;
}

export function useUIConfig(): UIConfigApi {
  return useContext(UIConfigContext).api;
}

const PHONE_QUERY = '(width < 40rem)';
const subscribePhone = (onChange: () => void) => {
  const media = window.matchMedia?.(PHONE_QUERY);
  if (!media) return noop;
  media.addEventListener('change', onChange);
  return () => media.removeEventListener('change', onChange);
};

export function usePhone(): boolean {
  return useSyncExternalStore(subscribePhone, () => window.matchMedia?.(PHONE_QUERY).matches ?? false, () => false);
}

type SupportedPresentation<K extends PresentationKey> = (typeof PRESENTATION_VALUES)[K][number];

/** The chosen presentation, before filling an unspecified width with the library default. */
export function useConfiguredPresentation<K extends PresentationKey>(
  key: K,
  prop?: PresentationChoice,
): SupportedPresentation<K> | undefined {
  const { api, configured } = useContext(UIConfigContext);
  const width = usePhone() ? 'phone' : 'desktop';
  const override = expand(prop)?.[width];
  if (override !== undefined) return resolve(key, override) as SupportedPresentation<K>;
  return configured[key][width] === undefined ? undefined : api.presentation[key][width] as SupportedPresentation<K>;
}

export function usePresentation<K extends PresentationKey>(key: K, prop?: PresentationChoice): SupportedPresentation<K> {
  return useConfiguredPresentation(key, prop) ?? PRESENTATION_DEFAULTS[key] as SupportedPresentation<K>;
}
