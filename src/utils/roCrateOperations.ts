import { RawGraphEntity } from "../types";

export const addEntityToRoCrate = (
  metadata: Record<string, unknown>,
  newEntity: RawGraphEntity
): Record<string, unknown> => {
  const graph = [
    ...((metadata["@graph"] as RawGraphEntity[]) || []),
  ];

  // Find root dataset via the metadata file descriptor
  const metadataFileElem = graph.find(
    (e) => e["@id"] === "ro-crate-metadata.json"
  );
  const rootId =
    (metadataFileElem?.about as { "@id": string } | undefined)?.["@id"] || "./";
  const rootIndex = graph.findIndex((e) => e["@id"] === rootId);

  // Add entity to graph
  graph.push(newEntity);

  // Update root dataset's hasPart
  if (rootIndex !== -1) {
    const root = { ...graph[rootIndex] };
    const hasPart = root.hasPart || [];
    const hasPartArray = Array.isArray(hasPart)
      ? [...(hasPart as { "@id": string }[])]
      : [hasPart as { "@id": string }];

    // Prevent duplicates
    if (!hasPartArray.some((ref) => ref["@id"] === newEntity["@id"])) {
      hasPartArray.push({ "@id": newEntity["@id"] });
    }
    root.hasPart = hasPartArray;
    graph[rootIndex] = root;
  }

  return {
    ...metadata,
    "@graph": graph,
  };
};

export const updateEntityInRoCrate = (
  metadata: Record<string, unknown>,
  updatedEntity: RawGraphEntity
): Record<string, unknown> => {
  const graph = ((metadata["@graph"] as RawGraphEntity[]) || []).map(
    (entity) =>
      entity["@id"] === updatedEntity["@id"] ? updatedEntity : entity
  );

  return {
    ...metadata,
    "@graph": graph,
  };
};

export const deleteEntityFromRoCrate = (
  metadata: Record<string, unknown>,
  entityId: string
): Record<string, unknown> => {
  const graph = ((metadata["@graph"] as RawGraphEntity[]) || []).filter(
    (entity) => entity["@id"] !== entityId
  );

  // Also remove from root dataset's hasPart
  const metadataFileElem = graph.find(
    (e) => e["@id"] === "ro-crate-metadata.json"
  );
  const rootId =
    (metadataFileElem?.about as { "@id": string } | undefined)?.["@id"] || "./";
  const rootIndex = graph.findIndex((e) => e["@id"] === rootId);

  if (rootIndex !== -1) {
    const root = { ...graph[rootIndex] };
    if (Array.isArray(root.hasPart)) {
      root.hasPart = (root.hasPart as { "@id": string }[]).filter(
        (ref) => ref["@id"] !== entityId
      );
    }
    graph[rootIndex] = root;
  }

  return {
    ...metadata,
    "@graph": graph,
  };
};

export const getRelativePathInCrate = (
  crateFilePath: string,
  selectedFilePath: string
): string | null => {
  // crateFilePath: "mydir/subfolder/ro-crate-metadata.json"
  // selectedFilePath: "mydir/subfolder/data/myfile.csv"
  const lastSlash = crateFilePath.lastIndexOf("/");
  const crateDir = lastSlash >= 0 ? crateFilePath.substring(0, lastSlash) : "";

  if (crateDir && !selectedFilePath.startsWith(crateDir + "/")) {
    return null; // File is outside crate directory
  }

  if (crateDir) {
    return selectedFilePath.substring(crateDir.length + 1);
  }

  // crateFilePath was just "ro-crate-metadata.json" (root level)
  return selectedFilePath;
};

export const getCrateDir = (crateFilePath: string): string => {
  const lastSlash = crateFilePath.lastIndexOf("/");
  return lastSlash >= 0 ? crateFilePath.substring(0, lastSlash) : "";
};
