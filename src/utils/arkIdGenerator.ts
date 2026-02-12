const NAAN = "59853";

export const generateArkId = (entityType: string, name: string): string => {
  const randomArray = new Uint8Array(4);
  crypto.getRandomValues(randomArray);
  const randomStr = Array.from(randomArray)
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");

  const safeName = (name || `entity-${randomStr}`)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .substring(0, 30);

  return `ark:${NAAN}/${entityType.toLowerCase()}-${safeName}-${randomStr}`;
};
