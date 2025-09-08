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
  textResource: TextResource<TKeys> | null;
  loading: boolean;
  error: string | null;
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
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadTexts = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(textsPath);
      if (!response.ok) {
        throw new Error(`Failed to load texts: ${response.statusText}`);
      }
      const textsData = (await response.json()) as ExtractDefinitions<TKeys>;
      const r = TextResource.create<TKeys>(textsData);
      setTextResource(r);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load texts");
      setTextResource(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTexts();
  }, [textsPath]);

  const value: TextsContextValue<TKeys> = {
    textResource,
    loading,
    error,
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
