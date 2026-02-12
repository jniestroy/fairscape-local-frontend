import { generateArkId } from "./arkIdGenerator";

export interface FormConfig {
  type?: string;
  sections: FormSection[];
}

export interface FormSection {
  id: string;
  title: string;
  description?: string;
  fields: FormField[];
}

export interface FormField {
  name: string;
  label: string;
  type: string;
  required?: boolean;
  readonly?: boolean;
  placeholder?: string;
  description?: string;
  options?: { value: string; label: string }[];
  rows?: number;
  defaultValue?: string;
  aiReady?: boolean;
}

export const initializeFormFromConfig = (
  config: FormConfig,
  entityType: string
): Record<string, unknown> => {
  const formData: Record<string, unknown> = {};

  config.sections.forEach((section) => {
    section.fields?.forEach((field) => {
      if (field.name === "@id") {
        formData[field.name] = generateArkId(entityType, "");
      } else if (
        field.type === "array" ||
        field.type === "identifier_list"
      ) {
        formData[field.name] = "";
      } else if (field.defaultValue === "today") {
        formData[field.name] = new Date().toISOString().split("T")[0];
      } else if (field.defaultValue) {
        formData[field.name] = field.defaultValue;
      } else {
        formData[field.name] = "";
      }
    });
  });

  return formData;
};

export const initializeFormFromEntity = (
  entity: Record<string, unknown>,
  config: FormConfig
): Record<string, unknown> => {
  const formData: Record<string, unknown> = {};

  config.sections.forEach((section) => {
    section.fields?.forEach((field) => {
      const value = entity[field.name];

      if (field.type === "identifier_list" && Array.isArray(value)) {
        formData[field.name] = value
          .map((v: { "@id": string }) => v["@id"])
          .join(", ");
      } else if (field.name === "keywords" && Array.isArray(value)) {
        formData[field.name] = (value as string[]).join(", ");
      } else if (field.name === "author") {
        formData[field.name] = Array.isArray(value)
          ? (value as string[]).join(", ")
          : value || "";
      } else {
        formData[field.name] = value ?? "";
      }
    });
  });

  return formData;
};

export const validateRequiredFields = (
  formData: Record<string, unknown>,
  config: FormConfig
): string[] => {
  const missingFields: string[] = [];

  config.sections.forEach((section) => {
    section.fields?.forEach((field) => {
      if (field.required && field.name !== "@id") {
        const value = formData[field.name];
        if (
          value === undefined ||
          value === null ||
          value === "" ||
          (Array.isArray(value) && value.length === 0)
        ) {
          missingFields.push(field.label || field.name);
        }
      }
    });
  });

  return missingFields;
};

export const extractFileMetadata = (
  file: File
): {
  name: string;
  dataFormat: string;
  contentSize: string;
  filename: string;
} => {
  const nameWithoutExt = file.name.replace(/\.[^/.]+$/, "");
  const mimeType = file.type || detectMimeFromExtension(file.name);
  const sizeStr = formatFileSize(file.size);

  return {
    name: nameWithoutExt,
    dataFormat: mimeType,
    contentSize: sizeStr,
    filename: file.name,
  };
};

export const formatFileSize = (bytes: number): string => {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(2)} KB`;
  if (bytes < 1024 * 1024 * 1024)
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  return `${(bytes / (1024 * 1024 * 1024)).toFixed(2)} GB`;
};

export const detectMimeFromExtension = (filename: string): string => {
  const ext = filename.split(".").pop()?.toLowerCase();

  const mimeMap: { [key: string]: string } = {
    csv: "text/csv",
    json: "application/json",
    py: "text/x-python",
    js: "application/javascript",
    ts: "application/typescript",
    jsx: "application/javascript",
    tsx: "application/typescript",
    html: "text/html",
    css: "text/css",
    xml: "application/xml",
    txt: "text/plain",
    md: "text/markdown",
    pdf: "application/pdf",
    zip: "application/zip",
    tar: "application/x-tar",
    gz: "application/gzip",
    png: "image/png",
    jpg: "image/jpeg",
    jpeg: "image/jpeg",
    gif: "image/gif",
    svg: "image/svg+xml",
    xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    xls: "application/vnd.ms-excel",
    docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    pptx: "application/vnd.openxmlformats-officedocument.presentationml.presentation",
    fastq: "application/fastq",
    fasta: "application/fasta",
    bam: "application/bam",
    vcf: "text/vcf",
    bed: "text/bed",
    sam: "text/sam",
    r: "text/x-r",
    rmd: "text/x-r-markdown",
    ipynb: "application/x-ipynb+json",
  };

  return mimeMap[ext || ""] || "application/octet-stream";
};
