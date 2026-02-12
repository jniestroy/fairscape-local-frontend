import React, { createContext, useContext, useState, useCallback } from "react";
import { LoadedCrate, Metadata, DraftCrate, DirectoryFile, MetadataLevel, RawGraphEntity } from "../types";

interface RoCrateContextType {
  crates: LoadedCrate[];
  setCrates: (crates: LoadedCrate[]) => void;
  updateCrateMetadata: (index: number, metadata: Metadata) => void;
  isLoading: boolean;
  setIsLoading: (loading: boolean) => void;
  draftCrate: DraftCrate | null;
  setDraftCrate: (draft: DraftCrate | null) => void;
  updateDraftEntities: (entities: RawGraphEntity[]) => void;
  addDraftEntity: (entity: RawGraphEntity) => void;
  updateDraftMetadataLevel: (level: MetadataLevel) => void;
}

const RoCrateContext = createContext<RoCrateContextType | null>(null);

export const RoCrateProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [crates, setCrates] = useState<LoadedCrate[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [draftCrate, setDraftCrate] = useState<DraftCrate | null>(null);

  const updateCrateMetadata = useCallback(
    (index: number, metadata: Metadata) => {
      setCrates((prev) =>
        prev.map((crate, i) => (i === index ? { ...crate, metadata } : crate))
      );
    },
    []
  );

  const updateDraftEntities = useCallback((entities: RawGraphEntity[]) => {
    setDraftCrate((prev) => prev ? { ...prev, entities } : null);
  }, []);

  const addDraftEntity = useCallback((entity: RawGraphEntity) => {
    setDraftCrate((prev) =>
      prev ? { ...prev, entities: [...prev.entities, entity] } : null
    );
  }, []);

  const updateDraftMetadataLevel = useCallback((level: MetadataLevel) => {
    setDraftCrate((prev) => prev ? { ...prev, metadataLevel: level } : null);
  }, []);

  return (
    <RoCrateContext.Provider
      value={{
        crates,
        setCrates,
        updateCrateMetadata,
        isLoading,
        setIsLoading,
        draftCrate,
        setDraftCrate,
        updateDraftEntities,
        addDraftEntity,
        updateDraftMetadataLevel,
      }}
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
