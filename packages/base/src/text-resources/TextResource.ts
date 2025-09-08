// Generic types that apps should implement
export interface TextKeyDefinition {
  text: string;
  params: any;
  hasParams: boolean;
}

export interface TextKeys {
  [key: string]: TextKeyDefinition;
}

export type TextKeyNames<T extends TextKeys> = keyof T;
export type TextParams<
  T extends TextKeys,
  K extends TextKeyNames<T>
> = T[K]["params"];
export type HasParams<
  T extends TextKeys,
  K extends TextKeyNames<T>
> = T[K]["hasParams"];

// Helper type to extract definitions from TextKeys
export type ExtractDefinitions<T extends TextKeys> = {
  [K in keyof T]: T[K]["text"];
};

export class TextResource<TKeys extends TextKeys = TextKeys> {
  static #PRIVATE_CONSTRUCTOR_TOKEN = Symbol("TextResource.constructorToken");

  static create<TKeys extends TextKeys = TextKeys>(
    defs: ExtractDefinitions<TKeys>
  ) {
    return new TextResource<TKeys>(
      defs,
      TextResource.#PRIVATE_CONSTRUCTOR_TOKEN
    );
  }

  #defs: ExtractDefinitions<TKeys>;

  // Get text value for a specific key with type-safe parameters
  get<K extends TextKeyNames<TKeys>>(
    key: K,
    // Use generated types for parameter inference
    ...args: HasParams<TKeys, K> extends true
      ? [substitutions: TextParams<TKeys, K>]
      : []
  ): string {
    const foundStr = this.#defs[key as keyof ExtractDefinitions<TKeys>];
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
  constructor(defs: ExtractDefinitions<TKeys>, token: symbol) {
    if (token !== TextResource.#PRIVATE_CONSTRUCTOR_TOKEN) {
      throw Error(
        "TextResource constructor is private. Use TextResource.create() instead."
      );
    }
    this.#defs = { ...defs };
  }
}
