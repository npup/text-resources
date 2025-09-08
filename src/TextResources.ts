export class TextResource<T extends Definitions> {
  static #PRIVATE_CONSTRUCTOR_TOKEN = Symbol("TextResource.constructorToken");

  static create<const T extends Definitions>(defs: T) {
    return new TextResource(defs, TextResource.#PRIVATE_CONSTRUCTOR_TOKEN);
  }

  #defs: T;

  // Returnera värde för en viss nyckel
  get<K extends keyof T>(
    key: K,
    // "optional required" som sköts av inferred-typerna
    ...args: HasAnyPlaceholders<T[K]> extends true
      ? [substitutions: RequiredSubstitutions<T[K]>]
      : []
  ): string {
    const foundStr = this.#defs[key];
    let result = String(foundStr);
    // plocka ut ersättningar, som kan finnas eller ej finnas, beroende
    // på vad inferred-typerna tvingat en att skicka som parametrar
    const substitutions = args[0];
    if (substitutions) {
      for (const [k, v] of Object.entries(substitutions)) {
        const value = String(v);
        // Gör de olika tänkbara ersättningarna för aktuellt nyckel/värde-par
        result = result.replaceAll(`{${k}}`, value); // otypad
        result = result.replaceAll(`{${k}:string}`, value); // string
        result = result.replaceAll(`{${k}:number}`, value); // number
      }
    }
    return result;
  }

  // privatiserad konstruktor!
  constructor(defs: T, token: symbol) {
    if (token !== TextResource.#PRIVATE_CONSTRUCTOR_TOKEN) {
      throw Error(
        "TextResource constructor is private. Use TextResource.create() instead."
      );
    }
    this.#defs = { ...defs };
  }
}

// Grundläggande typ för resursdefinitionen (nyckel => värde)
type Definitions = Record<string, string>;

// Extraherar placholder-nycklar och deras annoterade typer,
// dvs. `string` eller `number`.  Andra typer än dessa blir
// typade som `never` (dvs ogiltiga) vilket märks när man tvingas
// ange dem.
type ExtractPlaceholdersWithTypes<T extends string> =
  T extends `${string}{${infer P}}${infer Rest}`
    ? P extends `${infer Name}:${infer Type}`
      ? {
          [K in Name]: Type extends "number"
            ? number
            : Type extends "string"
            ? string
            : never;
        } & ExtractPlaceholdersWithTypes<Rest>
      : { [K in P]: string | number } & ExtractPlaceholdersWithTypes<Rest>
    : {};

// Upptäcker ev. placeholders
type HasAnyPlaceholders<T extends string> =
  T extends `${string}{${string}}${string}` ? true : false;

// Skapar typade ersättningsvärden
type RequiredSubstitutions<T extends string> = ExtractPlaceholdersWithTypes<T>;
