import { createRoot } from "react-dom/client";
const domRootSelector = ".app";
const domRoot = document.querySelector(domRootSelector);

import "css-to-go";

import { App } from "./App";
import { TextsProvider } from "@base/text-resources";

if (domRoot) {
  const appRoot = createRoot(domRoot);
  appRoot.render(
    <TextsProvider textsPath="/assets/texts/definitions.json">
      <App />
    </TextsProvider>
  );
}
