import { createContext, useContext, useEffect, useState } from "react";

import type { ReactNode } from "react";

const STORAGE_KEY = "carz_saved_vehicle_ids";

interface SavedVehiclesContextType {
  savedIds: number[];
  toggleSaved: (id: number) => void;
  removeSaved: (id: number) => void;
  isSaved: (id: number) => boolean;
  clearSaved: () => void;
}

const SavedVehiclesContext = createContext<
  SavedVehiclesContextType | undefined
>(undefined);

interface SavedVehiclesProviderProps {
  children: ReactNode;
}

const loadSavedIds = (): number[] => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);

    if (!stored) return [];

    const parsed: unknown = JSON.parse(stored);

    if (!Array.isArray(parsed)) return [];

    return [
      ...new Set(
        parsed.filter(
          (id): id is number =>
            typeof id === "number" && Number.isSafeInteger(id) && id > 0,
        ),
      ),
    ];
  } catch {
    return [];
  }
};

export function SavedVehiclesProvider({
  children,
}: SavedVehiclesProviderProps) {
  const [savedIds, setSavedIds] = useState<number[]>(loadSavedIds);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(savedIds));
    } catch (error) {
      console.error("Could not save CaRz saved vehicles:", error);
    }
  }, [savedIds]);

  const toggleSaved = (id: number) => {
    setSavedIds((previous) =>
      previous.includes(id)
        ? previous.filter((item) => item !== id)
        : [...previous, id],
    );
  };

  const removeSaved = (id: number) => {
    setSavedIds((previous) => previous.filter((item) => item !== id));
  };

  const isSaved = (id: number) => savedIds.includes(id);

  const clearSaved = () => setSavedIds([]);

  return (
    <SavedVehiclesContext.Provider
      value={{
        savedIds,
        toggleSaved,
        removeSaved,
        isSaved,
        clearSaved,
      }}
    >
      {children}
    </SavedVehiclesContext.Provider>
  );
}

export function useSavedVehicles() {
  const context = useContext(SavedVehiclesContext);

  if (!context) {
    throw new Error(
      "useSavedVehicles must be used inside SavedVehiclesProvider",
    );
  }

  return context;
}
