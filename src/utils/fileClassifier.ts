const SOFTWARE_EXTENSIONS = new Set([
  "py", "js", "ts", "jsx", "tsx", "r", "jl", "sh", "bash",
  "jar", "exe", "ipynb", "rmd", "m", "cpp", "c", "java",
  "go", "rs", "rb", "pl", "scala", "swift", "wdl", "nf",
  "snakefile", "cwl",
]);

const SKIP_FILES = new Set([
  "ro-crate-metadata.json",
  ".ds_store",
  "thumbs.db",
  ".gitignore",
  ".gitkeep",
]);

export const classifyFile = (
  filename: string
): "dataset" | "software" => {
  const ext = filename.split(".").pop()?.toLowerCase() || "";
  return SOFTWARE_EXTENSIONS.has(ext) ? "software" : "dataset";
};

export const shouldIncludeFile = (filename: string): boolean => {
  const lower = filename.toLowerCase();
  if (SKIP_FILES.has(lower)) return false;
  if (lower.startsWith(".")) return false;
  return true;
};

export const getExtension = (filename: string): string => {
  const parts = filename.split(".");
  return parts.length > 1 ? parts.pop()!.toLowerCase() : "";
};
