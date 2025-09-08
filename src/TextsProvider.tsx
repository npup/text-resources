import {
  createContext,
  useContext,
  useState,
  useEffect,
  type ReactNode,
} from "react";
import { TextResource } from "./TextResources";
import type { TextDefinitions } from "./appTexts/types";

interface TextsContextValue {
  textResource: TextResource<TextDefinitions> | null;
  loading: boolean;
  error: string | null;
  reload: () => void;
}

const TextsContext = createContext<TextsContextValue | undefined>(undefined);

interface TextsProviderProps {
  children: ReactNode;
  textsPath: string;
}

export function TextsProvider({ children, textsPath }: TextsProviderProps) {
  const [textResource, setTextResource] =
    useState<TextResource<TextDefinitions> | null>(null);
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
      const textsData = (await response.json()) as TextDefinitions;
      const r = TextResource.create(textsData);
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

  const value: TextsContextValue = {
    textResource,
    loading,
    error,
    reload: loadTexts,
  };

  return (
    <TextsContext.Provider value={value}>{children}</TextsContext.Provider>
  );
}

export function useTexts() {
  const context = useContext(TextsContext);
  if (context === undefined) {
    throw new Error("useTexts must be used within a TextsProvider");
  }
  return context;
}
