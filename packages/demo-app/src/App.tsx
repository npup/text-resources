import { useTexts } from "@base/text-resources";
import type { TextKeys } from "./texts/generated";

export function App() {
  const texts = useTexts<TextKeys>();

  // Test the type-safe text resource
  const greeting = texts.get("greeting", { name: "React" });
  const ageText = texts.get("mongo", { age: 42 });
  const simpleText = texts.get("fjant");
  const paramText = texts.get("fjant2", { something: "APP" });

  texts.get("ny4", { argh: 1 });

  return (
    <div>
      <h1>Text Resources Demo</h1>
      <p>greeting: {greeting}</p>
      <p>age text: {ageText}</p>
      <p>simple text: {simpleText}</p>
      <p>param text: {paramText}</p>
      <p>En ny nyckel: {texts.get("popp")}</p>
      <p>En ny nyckel2: {texts.get("fy")}</p>
      <p>En ny nyckel3: {texts.get("ny3")}</p>
      <p>En ny nyckel4: {texts.get("ny4", { arg: "argh!" })}</p>
      <p>En ny nyckel5: {texts.get("ny5", { arg: 666 })}</p>
      <button onClick={texts.reload}>
        Reload Texts (to test runtime updates)
      </button>
    </div>
  );
}
