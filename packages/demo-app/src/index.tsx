import { createRoot } from "react-dom/client";
const domRootSelector = ".app";
const domRoot = document.querySelector(domRootSelector);

import "css-to-go";

import { App } from "./App";
import { TextsProvider } from "@base/text-resources";
import type { TextKeys } from "./appTexts/types";

if (domRoot) {
  const appRoot = createRoot(domRoot);
  appRoot.render(
    <TextsProvider<TextKeys> textsPath="/assets/appTexts/definitions.json">
      <App />
    </TextsProvider>
  );
}
