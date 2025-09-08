/******************************************
/* Autogenererat från definitions.json
/* Redigeras EJ manuellt!
******************************************/

const TEXTS = {
  "fjant": "edited Fjant!!!",
  "fjant2": "Fjant {something}",
  "mongo": "Mongo {age:number}.",
  "greeting": "Hello {name:string}!",
  "greeting2": "Hello {name:boolean}!",
  "popp": "POPPe!",
  "fy": "hej",
  "ny3": "NY!",
  "ny4": "Ny {arg}",
  "ny5": "Ny {arg:number}"
} as const;

type ParamsMap = {
  "fjant": never;
  "fjant2": { something: string | number };
  "mongo": { age: number };
  "greeting": { name: string };
  "greeting2": { name: never };
  "popp": never;
  "fy": never;
  "ny3": never;
  "ny4": { arg: string | number };
  "ny5": { arg: number };
};

export type TextKeys = {
  [K in keyof typeof TEXTS]: {
    text: typeof TEXTS[K];
    params: ParamsMap[K];
    hasParams: ParamsMap[K] extends never ? false : true;
  };
};
