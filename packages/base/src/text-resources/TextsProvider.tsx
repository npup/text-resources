import {
  createContext,
  useContext,
  useState,
  useEffect,
  type ReactNode,
} from "react";
import { TextResource } from "./TextResource";

interface TextsContextValue {
  get: (key: string, substitutions?: Record<string, string | number>) => string;
  reload: () => void;
}

// Generic-less context - app applies typing via useTexts<T>()
const TextsContext = createContext<TextsContextValue | undefined>(undefined);

interface TextsProviderProps {
  children: ReactNode;
  textsPath: string;
}

export function TextsProvider({ children, textsPath }: TextsProviderProps) {
  const [textResource, setTextResource] = useState<TextResource | null>(null);

  const loadTexts = async () => {
    try {
      const response = await fetch(textsPath);
      if (!response.ok) {
        throw new Error(`Failed to load texts: ${response.statusText}`);
      }
      const textsData = (await response.json()) as Record<string, string>;
      const r = TextResource.create(textsData);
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

  const value: TextsContextValue = {
    get: textResource.get.bind(textResource),
    reload: loadTexts,
  };

  return (
    <TextsContext.Provider value={value}>{children}</TextsContext.Provider>
  );
}

export function useTexts<TKeys>() {
  const context = useContext(TextsContext);
  if (context === undefined) {
    throw new Error("useTexts must be used within a TextsProvider");
  }

  type KeyNames = keyof TKeys;
  type Params<K extends KeyNames> = TKeys[K] extends { params: infer P }
    ? P
    : never;
  type HasParams<K extends KeyNames> = TKeys[K] extends {
    hasParams: infer H;
  }
    ? H
    : false;

  type GetFn = <K extends KeyNames>(
    key: K,
    ...args: HasParams<K> extends true ? [substitutions: Params<K>] : []
  ) => string;

  const getTyped = ((
    key: string,
    substitutions?: Record<string, string | number>
  ) => context.get(key, substitutions)) as GetFn;

  return {
    get: getTyped,
    reload: context.reload,
  };
}
