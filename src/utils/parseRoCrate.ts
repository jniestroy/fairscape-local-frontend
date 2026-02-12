import { RawGraphEntity, Metadata, EntityItem, CrateSummary } from "../types";

export const findRootEntity = (
  graph: RawGraphEntity[]
): RawGraphEntity | undefined => {
  const metadataDescriptor = graph.find(
    (e) =>
      e["@id"] === "ro-crate-metadata.json" ||
      e["@id"] === null ||
      e["@id"] === "./ro-crate-metadata.json"
  );

  let rootId = metadataDescriptor?.about?.["@id"];

  if (
    !rootId &&
    metadataDescriptor?.about &&
    Array.isArray(metadataDescriptor.about) &&
    metadataDescriptor.about.length > 0
  ) {
    rootId = metadataDescriptor.about[0]["@id"];
  }

  if (rootId === "./" && metadataDescriptor) {
    const mainEntity = graph.find(
      (e) =>
        Array.isArray(e["@type"]) &&
        e["@type"].includes("https://w3id.org/EVI#ROCrate")
    );
    if (mainEntity) return mainEntity;
  }

  if (rootId) {
    const foundRoot = graph.find((e) => e["@id"] === rootId);
    if (foundRoot) return foundRoot;
  }

  return (
    graph.find(
      (e) =>
        (Array.isArray(e["@type"]) &&
          e["@type"].includes("https://w3id.org/EVI#ROCrate")) ||
        e["@id"] === "./"
    ) || graph.find((e) => e["@id"] === "./")
  );
};

export interface CategorizedEntities {
  datasets: EntityItem[];
  software: EntityItem[];
  computations: EntityItem[];
  samples: EntityItem[];
  experiments: EntityItem[];
  instruments: EntityItem[];
  other: EntityItem[];
}

export const categorizeEntities = (
  graph: RawGraphEntity[]
): CategorizedEntities => {
  const result: CategorizedEntities = {
    datasets: [],
    software: [],
    computations: [],
    samples: [],
    experiments: [],
    instruments: [],
    other: [],
  };

  if (!graph || !Array.isArray(graph)) return result;

  const metadataEntity = graph.find(
    (e) => e["@id"] === null || e["@id"] === "ro-crate-metadata.json"
  );
  const rootId = metadataEntity?.about?.["@id"] || "./";

  const entities = graph.filter(
    (entity) =>
      entity["@id"] !== null &&
      entity["@id"] !== "ro-crate-metadata.json" &&
      entity["@id"] !== rootId
  );

  entities.forEach((entity) => {
    const types = Array.isArray(entity["@type"])
      ? entity["@type"]
      : typeof entity["@type"] === "string"
      ? [entity["@type"]]
      : [];
    const name =
      entity.name ||
      entity["@id"]?.split("/").pop() ||
      entity["@id"] ||
      "Unnamed Entity";
    const description = entity.description || "";
    const date =
      entity.datePublished || entity.dateCreated || entity.dateModified || "";
    const id =
      entity["@id"] || `genid-${Math.random().toString(16).slice(2)}`;

    const item: EntityItem = {
      name,
      description,
      contentStatus: entity.contentUrl ? "External" : "Metadata Only",
      contentUrl: entity.contentUrl || "",
      date,
      id,
    };

    if (
      types.includes("https://w3id.org/EVI#Dataset") ||
      types.includes("Dataset") ||
      types.includes("EVI:Dataset") ||
      types.includes("evi:dataset")
    ) {
      result.datasets.push(item);
    } else if (
      types.includes("https://w3id.org/EVI#Software") ||
      types.includes("evi:software") ||
      types.includes("Software") ||
      types.includes("EVI:Software") ||
      types.includes("SoftwareApplication") ||
      types.includes("SoftwareSourceCode")
    ) {
      result.software.push(item);
    } else if (
      types.includes("https://w3id.org/EVI#Computation") ||
      types.includes("Computation") ||
      types.includes("EVI:Computation") ||
      types.includes("ComputationalWorkflow")
    ) {
      result.computations.push(item);
    } else if (types.includes("https://w3id.org/EVI#Sample")) {
      result.samples.push(item);
    } else if (types.includes("https://w3id.org/EVI#Experiment")) {
      result.experiments.push(item);
    } else if (types.includes("https://w3id.org/EVI#Instrument")) {
      result.instruments.push(item);
    } else {
      item.type = (types[0] as string) || "Unknown";
      result.other.push(item);
    }
  });

  return result;
};

export const getCrateSummary = (
  metadata: Metadata,
  index: number
): CrateSummary => {
  const graph = (metadata["@graph"] as RawGraphEntity[]) || [];
  const root = findRootEntity(graph);
  const entities = categorizeEntities(graph);

  return {
    index,
    name: root?.name || root?.headline || "Untitled",
    description: root?.description || root?.abstract || "",
    datasets: entities.datasets.length,
    software: entities.software.length,
    computations: entities.computations.length,
    other:
      entities.samples.length +
      entities.experiments.length +
      entities.instruments.length +
      entities.other.length,
    totalEntities:
      entities.datasets.length +
      entities.software.length +
      entities.computations.length +
      entities.samples.length +
      entities.experiments.length +
      entities.instruments.length +
      entities.other.length,
  };
};
