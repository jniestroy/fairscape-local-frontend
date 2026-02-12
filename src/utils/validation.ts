import Ajv from "ajv";
import addFormats from "ajv-formats";

import datasetSchema from "../schemas/Dataset.json";
import softwareSchema from "../schemas/Software.json";
import computationSchema from "../schemas/Computation.json";

const ajv = new Ajv({
  useDefaults: true,
  coerceTypes: true,
  allErrors: true,
  strict: false,
});
addFormats(ajv);

const schemaMap: Record<string, object> = {
  dataset: datasetSchema,
  software: softwareSchema,
  computation: computationSchema,
};

const validatorCache = new Map<string, ReturnType<typeof ajv.compile>>();

export interface ValidationResult {
  valid: boolean;
  errors: string[];
}

export const validateEntity = (
  entityType: string,
  data: Record<string, unknown>
): ValidationResult => {
  const normalizedType = entityType.toLowerCase();
  const schema = schemaMap[normalizedType];

  if (!schema) {
    return { valid: true, errors: [] };
  }

  let validate = validatorCache.get(normalizedType);
  if (!validate) {
    validate = ajv.compile(schema);
    validatorCache.set(normalizedType, validate);
  }

  // Validate a copy so defaults don't mutate the original
  const dataCopy = JSON.parse(JSON.stringify(data));
  const valid = validate(dataCopy);

  if (!valid && validate.errors) {
    const errors = validate.errors.map((e) => {
      const path = e.instancePath || "(root)";
      return `${path}: ${e.message}`;
    });
    return { valid: false, errors };
  }

  return { valid: true, errors: [] };
};
