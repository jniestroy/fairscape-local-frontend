import { FormConfig, FormSection } from "./formUtils";
import { MetadataLevel } from "../types";

export const filterFieldsByVisibility = (
  config: FormConfig,
  visibility: MetadataLevel
): FormConfig => {
  if (visibility === "all" || !config.sections) {
    return config;
  }

  const filteredSections = config.sections
    .map((section: FormSection) => {
      const filteredFields =
        visibility === "minimal"
          ? section.fields?.filter((field) => field.required)
          : section.fields?.filter((field) => field.aiReady);

      return { ...section, fields: filteredFields || [] };
    })
    .filter((section) => section.fields.length > 0);

  return { ...config, sections: filteredSections };
};

export const countFieldsByVisibility = (
  config: FormConfig
): { minimal: number; aiReady: number; all: number } => {
  let minimal = 0;
  let aiReady = 0;
  let all = 0;

  config.sections?.forEach((section) => {
    section.fields?.forEach((field) => {
      all++;
      if (field.required) minimal++;
      if (field.aiReady) aiReady++;
    });
  });

  return { minimal, aiReady, all };
};
