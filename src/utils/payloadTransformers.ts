export interface IdentifierValue {
  "@id": string;
}

export const transformKeywordsToArray = (csvString: string): string[] => {
  if (!csvString || typeof csvString !== "string") {
    return [];
  }
  return csvString
    .split(",")
    .map((keyword) => keyword.trim())
    .filter((keyword) => keyword.length > 0);
};

export const transformToIdentifierValueArray = (
  arkIds: string | string[]
): IdentifierValue[] => {
  if (!arkIds) {
    return [];
  }
  if (Array.isArray(arkIds)) {
    return arkIds
      .filter((id) => id && id.trim())
      .map((id) => ({ "@id": id.trim() }));
  }
  if (typeof arkIds === "string") {
    return arkIds
      .split(",")
      .map((id) => id.trim())
      .filter((id) => id.length > 0)
      .map((id) => ({ "@id": id }));
  }
  return [];
};

export const getEntitySchemaType = (entityType: string): string => {
  const normalizedType = entityType.toLowerCase();
  const typeMap: { [key: string]: string } = {
    dataset: "https://w3id.org/EVI#Dataset",
    software: "https://w3id.org/EVI#Software",
    computation: "https://w3id.org/EVI#Computation",
    schema: "evi:Schema",
    annotation: "https://w3id.org/EVI#Annotation",
    rocrate: "https://w3id.org/EVI#ROCrate",
  };
  return (
    typeMap[normalizedType] ||
    `https://w3id.org/EVI#${entityType.charAt(0).toUpperCase() + entityType.slice(1)}`
  );
};

export const getAdditionalType = (entityType: string): string => {
  return entityType.charAt(0).toUpperCase() + entityType.slice(1);
};

const IDENTIFIER_FIELDS = [
  "generatedBy",
  "derivedFrom",
  "usedByComputation",
  "usedDataset",
  "usedSoftware",
  "usedMLModel",
  "generated",
  "dataSchema",
];

export const transformFormDataToPayload = (
  _entityType: string,
  formData: Record<string, unknown>
): Record<string, unknown> => {
  const transformed: Record<string, unknown> = {};

  Object.keys(formData).forEach((key) => {
    const value = formData[key];

    if (value === "" || value === null || value === undefined) {
      return;
    }

    if (key === "keywords") {
      const keywordsArray = transformKeywordsToArray(value as string);
      if (keywordsArray.length > 0) {
        transformed[key] = keywordsArray;
      }
      return;
    }

    if (IDENTIFIER_FIELDS.includes(key)) {
      const identifierArray = transformToIdentifierValueArray(
        value as string | string[]
      );
      if (identifierArray.length > 0) {
        transformed[key] = identifierArray;
      }
      return;
    }

    transformed[key] = value;
  });

  return transformed;
};
