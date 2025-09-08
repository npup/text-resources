// Auto-generated from texts.json - do not edit manually
// Run 'npm run generate-types' to regenerate this file

// Enhanced type definitions with parameter inference
export type TextKeys = {
  "fjant": {
    text: "edited Fjant!!!";
    params: never;
    hasParams: false;
  };
  "fjant2": {
    text: "Fjant {something}";
    params: { something: string | number };
    hasParams: true;
  };
  "mongo": {
    text: "Mongo {age:number}.";
    params: { age: number };
    hasParams: true;
  };
  "greeting": {
    text: "Hello {name:string}!";
    params: { name: string };
    hasParams: true;
  };
  "greeting2": {
    text: "Hello {name:boolean}!";
    params: { name: never };
    hasParams: true;
  };
  "popp": {
    text: "POPPe!";
    params: never;
    hasParams: false;
  };
  "fy": {
    text: "hej";
    params: never;
    hasParams: false;
  };
  "ny3": {
    text: "NY!";
    params: never;
    hasParams: false;
  };
  "ny4": {
    text: "Ny {arg}";
    params: { arg: string | number };
    hasParams: true;
  };
  "ny5": {
    text: "Ny {arg:number}";
    params: { arg: number };
    hasParams: true;
  }
};

// Extract just the key names for autocomplete
export type TextKeyNames = keyof TextKeys;

// Get parameter type for a specific key
export type TextParams<K extends TextKeyNames> = TextKeys[K]['params'];

// Check if a key has parameters
export type HasParams<K extends TextKeyNames> = TextKeys[K]['hasParams'];

// Basic definitions type (for backward compatibility)
export type TextDefinitions = {
  "fjant": "edited Fjant!!!";
  "fjant2": "Fjant {something}";
  "mongo": "Mongo {age:number}.";
  "greeting": "Hello {name:string}!";
  "greeting2": "Hello {name:boolean}!";
  "popp": "POPPe!";
  "fy": "hej";
  "ny3": "NY!";
  "ny4": "Ny {arg}";
  "ny5": "Ny {arg:number}";
};

// Helper type to get all keys that require parameters
export type KeysWithParams = {
  [K in TextKeyNames]: HasParams<K> extends true ? K : never;
}[TextKeyNames];

// Helper type to get all keys that don't require parameters  
export type KeysWithoutParams = {
  [K in TextKeyNames]: HasParams<K> extends false ? K : never;
}[TextKeyNames];
