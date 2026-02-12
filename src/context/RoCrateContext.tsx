import React, { createContext, useContext, useState, useCallback } from "react";
import { LoadedCrate, Metadata } from "../types";

interface RoCrateContextType {
  crates: LoadedCrate[];
  setCrates: (crates: LoadedCrate[]) => void;
  updateCrateMetadata: (index: number, metadata: Metadata) => void;
  isLoading: boolean;
  setIsLoading: (loading: boolean) => void;
}

const RoCrateContext = createContext<RoCrateContextType | null>(null);

export const RoCrateProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [crates, setCrates] = useState<LoadedCrate[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const updateCrateMetadata = useCallback(
    (index: number, metadata: Metadata) => {
      setCrates((prev) =>
        prev.map((crate, i) => (i === index ? { ...crate, metadata } : crate))
      );
    },
    []
  );

  return (
    <RoCrateContext.Provider
      value={{ crates, setCrates, updateCrateMetadata, isLoading, setIsLoading }}
    >
      {children}
    </RoCrateContext.Provider>
  );
};

export const useRoCrates = (): RoCrateContextType => {
  const context = useContext(RoCrateContext);
  if (!context) {
    throw new Error("useRoCrates must be used within a RoCrateProvider");
  }
  return context;
};
