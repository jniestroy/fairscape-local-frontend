export interface RawGraphEntity {
  "@id": string;
  "@type": string | string[];
  name?: string;
  label?: string;
  description?: string;
  [key: string]: any;
}

export type Metadata = RawGraphEntity;

export interface MetadataProperty {
  key: string;
  name: string;
}

export interface EntityItem {
  name: string;
  description: string;
  contentStatus?: string;
  date?: string;
  type?: string;
  id?: string;
  contentUrl?: string | string[];
}

export interface TabConfig {
  id: string;
  label: string;
  count: number;
}

export interface LoadedCrate {
  fileName: string;
  filePath: string;
  metadata: Metadata;
  crateDir: string;
}

export interface CrateSummary {
  index: number;
  name: string;
  description: string;
  datasets: number;
  software: number;
  computations: number;
  other: number;
  totalEntities: number;
}

export type MetadataLevel = "minimal" | "ai-ready" | "all";

export interface DirectoryFile {
  file: File;
  relativePath: string;
  name: string;
  extension: string;
  size: number;
  mimeType: string;
  classification: "dataset" | "software";
}

export interface DraftCrate {
  rootMetadata: RawGraphEntity;
  entities: RawGraphEntity[];
  directoryFiles: DirectoryFile[];
  metadataLevel: MetadataLevel;
  selectedDirName: string;
}
