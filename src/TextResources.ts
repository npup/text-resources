type Definitions = Record<string, string>;

// Extract placeholder names from template strings like {age} from "I am {age} years old"
type ExtractPlaceholders<T extends string> =
  T extends `${string}{${infer P}}${infer Rest}`
    ? P | ExtractPlaceholders<Rest>
    : never;

// Create required substitutions type based on placeholders found in the string
type RequiredSubstitutions<T extends string> =
  ExtractPlaceholders<T> extends never
    ? {}
    : Record<ExtractPlaceholders<T>, string | number>;

export class TextResource<T extends Definitions> {
  static create<const T extends Definitions>(defs: T) {
    return new TextResource(defs);
  }
  constructor(defs: T) {
    this.#defs = defs;
  }
  #defs: T;

  get<K extends keyof T>(
    key: K,
    ...args: ExtractPlaceholders<T[K]> extends never
      ? []
      : [substitutions: RequiredSubstitutions<T[K]>]
  ): string {
    const foundStr = this.#defs[key];
    let result = String(foundStr);
    const substitutions = args[0] || {};
    for (const [k, v] of Object.entries(
      substitutions as Record<string, string | number>
    )) {
      result = result.replaceAll(`{${k}}`, String(v));
    }
    return result;
  }
}
