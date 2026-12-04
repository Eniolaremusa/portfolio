/*
 * Production stand-in for DialKit (aliased in next.config.ts for production builds only).
 * The tuning panels exist only in development; on the live site the components get their config's
 * default values, and none of DialKit's code ships. Types still come from the real package.
 */

type Config = Record<string, unknown>;

const cache = new WeakMap<object, Record<string, unknown>>();

/** The value each control starts at: a slider's first number, a select's default, a folder's contents. */
function defaults(config: Config): Record<string, unknown> {
  const hit = cache.get(config);
  if (hit) return hit;
  const out: Record<string, unknown> = {};
  for (const [key, def] of Object.entries(config)) {
    if (key.startsWith("_")) continue;
    if (Array.isArray(def)) out[key] = def[0];
    else if (def && typeof def === "object") {
      const d = def as { type?: string; default?: unknown };
      if (d.type === "action") continue;
      if (d.type) out[key] = d.default;
      else out[key] = defaults(def as Config);
    } else out[key] = def;
  }
  cache.set(config, out);
  return out;
}

const noop = () => {};

export function useDialKit(_name: string, config: Config) {
  return defaults(config);
}

export function useDialKitController(_name: string, config: Config) {
  const values = defaults(config);
  return {
    values,
    setValue: noop,
    setValues: noop,
    resetValues: noop,
    setOpen: noop,
    getOpen: () => false,
    getValues: () => values,
  };
}

export function DialRoot() {
  return null;
}
