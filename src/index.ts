import { TextResource } from "./TextResources.ts";

const r = TextResource.create({
  fjant: "Fjant",
  mongo: "Mongo {age}.",
} as const);

const x = r.get("fjant");
console.log("x is", x);
const m = r.get("mongo", { age: 10 });
console.log("mongo", m);
