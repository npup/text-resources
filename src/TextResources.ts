import type {
  TextKeyNames,
  TextParams,
  HasParams,
} from "./generated-text-types.js";

export class TextResource<T extends Record<string, string>> {
  static #PRIVATE_CONSTRUCTOR_TOKEN = Symbol("TextResource.constructorToken");

  static create<const T extends Record<string, string>>(defs: T) {
    return new TextResource(defs, TextResource.#PRIVATE_CONSTRUCTOR_TOKEN);
  }

  #defs: T;

  // Get text value for a specific key with type-safe parameters
  get<K extends TextKeyNames>(
    key: K,
    // Use generated types for parameter inference
    ...args: HasParams<K> extends true ? [substitutions: TextParams<K>] : []
  ): string {
    const foundStr = this.#defs[key as keyof T];
    let result = String(foundStr);

    // Apply substitutions if provided
    const substitutions = args[0];
    if (substitutions) {
      for (const [k, v] of Object.entries(substitutions)) {
        const value = String(v);
        // Replace all possible placeholder formats
        result = result.replaceAll(`{${k}}`, value); // untyped
        result = result.replaceAll(`{${k}:string}`, value); // string
        result = result.replaceAll(`{${k}:number}`, value); // number
        result = result.replaceAll(`{${k}:boolean}`, value); // boolean (invalid but handled)
      }
    }
    return result;
  }

  // Private constructor
  constructor(defs: T, token: symbol) {
    if (token !== TextResource.#PRIVATE_CONSTRUCTOR_TOKEN) {
      throw Error(
        "TextResource constructor is private. Use TextResource.create() instead."
      );
    }
    this.#defs = { ...defs };
  }
}
