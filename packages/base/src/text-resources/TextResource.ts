export class TextResource {
  static #PRIVATE_CONSTRUCTOR_TOKEN = Symbol("TextResource.constructorToken");

  static create(defs: Record<string, string>) {
    return new TextResource(defs, TextResource.#PRIVATE_CONSTRUCTOR_TOKEN);
  }

  #defs: Record<string, string>;

  // Runtime-only get; compile-time typing is applied via the hook
  get(key: string, substitutions?: Record<string, string | number>): string {
    const foundStr = this.#defs[key];
    let result = String(foundStr ?? "");

    if (substitutions) {
      for (const [k, v] of Object.entries(substitutions)) {
        const value = String(v);
        result = result.replaceAll(`{${k}}`, value);
        result = result.replaceAll(`{${k}:string}`, value);
        result = result.replaceAll(`{${k}:number}`, value);
        result = result.replaceAll(`{${k}:boolean}`, value);
      }
    }
    return result;
  }

  constructor(defs: Record<string, string>, token: symbol) {
    if (token !== TextResource.#PRIVATE_CONSTRUCTOR_TOKEN) {
      throw Error(
        "TextResource constructor is private. Use TextResource.create() instead."
      );
    }
    this.#defs = { ...defs };
  }
}
