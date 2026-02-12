import { DirectoryFile, RawGraphEntity } from "../types";
import { generateArkId } from "./arkIdGenerator";
import { detectMimeFromExtension, formatFileSize } from "./formUtils";

export const generateEntityFromFile = (
  dirFile: DirectoryFile,
  rootMetadata: RawGraphEntity
): RawGraphEntity => {
  const today = new Date().toISOString().split("T")[0];
  const nameWithoutExt = dirFile.name.replace(/\.[^/.]+$/, "");
  const entityType = dirFile.classification;

  const mimeType = detectMimeFromExtension(dirFile.name);
  const sizeStr = formatFileSize(dirFile.size);
  const description =
    entityType === "dataset"
      ? `${nameWithoutExt} dataset file (${dirFile.extension.toUpperCase()}, ${sizeStr})`
      : `${nameWithoutExt} software file (${dirFile.extension.toUpperCase()})`;

  const baseEntity: RawGraphEntity = {
    "@id": generateArkId(entityType, nameWithoutExt),
    "@type":
      entityType === "dataset"
        ? "https://w3id.org/EVI#Dataset"
        : "https://w3id.org/EVI#Software",
    name: nameWithoutExt,
    description,
    keywords: rootMetadata.keywords || [],
    author: rootMetadata.author || "",
    contentUrl: dirFile.relativePath,
    format: mimeType,
    contentSize: sizeStr,
  };

  if (entityType === "dataset") {
    baseEntity.datePublished = today;
    baseEntity.version = "1.0.0";
    baseEntity.license = rootMetadata.license || "";
  } else {
    baseEntity.dateModified = today;
    baseEntity.fileFormat = detectMimeFromExtension(dirFile.name);
    baseEntity.license = rootMetadata.license || "";
  }

  return baseEntity;
};

export const buildRoCrateMetadata = (
  rootEntity: RawGraphEntity,
  entities: RawGraphEntity[]
): Record<string, unknown> => {
  const hasPart = entities.map((e) => ({ "@id": e["@id"] }));

  return {
    "@context": {
      "@vocab": "https://schema.org/",
      EVI: "https://w3id.org/EVI#",
    },
    "@graph": [
      {
        "@id": "ro-crate-metadata.json",
        "@type": "CreativeWork",
        about: { "@id": rootEntity["@id"] },
        conformsTo: { "@id": "https://w3id.org/ro/crate/1.1" },
      },
      {
        ...rootEntity,
        hasPart,
      },
      ...entities,
    ],
  };
};
