import { TextResource } from "./TextResources.ts";

const r = TextResource.create({
  fjant: "Fjant",
  fjant2: "Fjant {something}",
  mongo: "Mongo {age:number}.",
  greeting: "Hello {name:string}!",
  greeting2: "Hello {name:boolean}!",
});

r.get("fjant");
const fjant1 = r.get("fjant");
console.log("fjant1 is", fjant1);

const fjant2 = r.get("fjant2", { something: 1 });

r.get("mongo", { age: "2" });

r.get("greeting", { name: "1" });
console.log("fjant2 is", fjant2);
const m = r.get("mongo", { age: 1 }); // Must be number now!
const g = r.get("greeting", { name: "John" }); // Must be string
// This should error - greeting2 has {name:boolean} which should be never
// const g2 = r.get("greeting2"); // Should require substitutions
//const g2 = r.get("greeting2", { name: 1 }); // Should error because name should be never

console.log("mongo", m);
console.log("greeting", g);

const _x = r.get("fjant2", { something: "true" });
