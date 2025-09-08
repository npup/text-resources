import { useTexts } from "@base/text-resources";
import type { TextKeys } from "./appTexts/types";

export function App() {
  const { textResource, loading, error, reload } = useTexts<TextKeys>();

  if (loading) {
    return <div>Loading texts...</div>;
  }

  if (error) {
    return <div>Error: {error}</div>;
  }

  if (!textResource) {
    return <div>No text resource available</div>;
  }

  textResource.get("fy");
  textResource.get("mongo", { age: 1 });
  // Test the type-safe text resource
  const greeting = textResource.get("greeting", { name: "React" });
  const mongo = textResource.get("mongo", { age: 42 });
  const fjant = textResource.get("fjant"); // No params needed
  const fjant2 = textResource.get("fjant2", { something: "APP" });

  return (
    <div>
      <h1>Text Resources Demo</h1>
      <p>greeting: {greeting}</p>
      <p>mongo: {mongo}</p>
      <p>fjant: {fjant}</p>
      <p>fjant2: {fjant2}</p>
      <p>En ny nyckel: {textResource.get("popp")}</p>
      <p>En ny nyckel2: {textResource.get("fy")}</p>
      <p>En ny nyckel3: {textResource.get("ny3")}</p>
      <p>En ny nyckel4: {textResource.get("ny4", { arg: "argh!" })}</p>
      <p>En ny nyckel5: {textResource.get("ny5", { arg: 666 })}</p>
      <button onClick={reload}>Reload Texts (to test runtime updates)</button>
    </div>
  );
}
