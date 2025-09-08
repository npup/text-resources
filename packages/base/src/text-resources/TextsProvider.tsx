import {
  createContext,
  useContext,
  useState,
  useEffect,
  type ReactNode,
} from "react";
import {
  TextResource,
  type TextKeys,
  type ExtractDefinitions,
} from "./TextResource";

interface TextsContextValue<TKeys extends TextKeys> {
  get: TextResource<TKeys>["get"];
  reload: () => void;
}

// Generic context - will be typed by the app
const TextsContext = createContext<TextsContextValue<any> | undefined>(
  undefined
);

interface TextsProviderProps<TKeys extends TextKeys> {
  children: ReactNode;
  textsPath: string;
}

export function TextsProvider<TKeys extends TextKeys>({
  children,
  textsPath,
}: TextsProviderProps<TKeys>) {
  const [textResource, setTextResource] = useState<TextResource<TKeys> | null>(
    null
  );

  const loadTexts = async () => {
    try {
      const response = await fetch(textsPath);
      if (!response.ok) {
        throw new Error(`Failed to load texts: ${response.statusText}`);
      }
      const textsData = (await response.json()) as ExtractDefinitions<TKeys>;
      const r = TextResource.create<TKeys>(textsData);
      setTextResource(r);
    } catch (err) {
      console.error("Failed to load texts:", err);
      setTextResource(null);
    }
  };

  useEffect(() => {
    loadTexts();
  }, [textsPath]);

  // Return null while texts are loading
  if (!textResource) {
    return null;
  }

  const value: TextsContextValue<TKeys> = {
    get: textResource.get.bind(textResource),
    reload: loadTexts,
  };

  return (
    <TextsContext.Provider value={value}>{children}</TextsContext.Provider>
  );
}

export function useTexts<TKeys extends TextKeys>(): TextsContextValue<TKeys> {
  const context = useContext(TextsContext);
  if (context === undefined) {
    throw new Error("useTexts must be used within a TextsProvider");
  }
  return context;
}
