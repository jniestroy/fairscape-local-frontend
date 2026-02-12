import { Metadata, RawGraphEntity } from "../types";
import { findRootEntity } from "./parseRoCrate";

const resolveLink = (value: any, graph: RawGraphEntity[]): string => {
  if (typeof value === "string") return value;
  if (typeof value === "object" && value !== null && value["@id"]) {
    const linkedEntity = graph.find((e: RawGraphEntity) => e["@id"] === value["@id"]);
    return linkedEntity?.name || linkedEntity?.label || value["@id"];
  }
  return String(value);
};

export interface OverviewData {
  title: string;
  version?: string;
  id_value: string;
  doi?: string;
  release_date?: string;
  content_size?: string;
  description?: string;
  authors?: string;
  publisher?: string;
  principal_investigator?: string;
  contact_email?: string;
  license_value?: string;
  keywords?: string | string[];
  citation?: string;
  human_subject?: string | boolean;
  funding?: string;
  completeness?: string;
  related_publications?: string[];
  externalUrl?: string;
  contentUrl?: string;
  copyright?: string;
  notebookUrl?: string;
  additionalCustomProperties?: Array<{
    name: string;
    value: string | string[];
  }>;
}

export const processOverview = (metadata: Metadata): OverviewData => {
  const graph = (metadata["@graph"] as RawGraphEntity[]) || [];
  const root = findRootEntity(graph);

  if (!root) return {} as OverviewData;

  let authors = "";
  if (root.author) {
    if (Array.isArray(root.author)) {
      authors = root.author
        .map((a: any) =>
          typeof a === "object" && a !== null && a.name ? a.name : String(a)
        )
        .join("; ");
    } else if (
      typeof root.author === "object" &&
      root.author !== null &&
      (root.author as any).name
    ) {
      authors = (root.author as any).name;
    } else {
      authors = String(root.author);
    }
  } else if (root.creator) {
    if (Array.isArray(root.creator)) {
      authors = root.creator.map((c: any) => resolveLink(c, graph)).join(", ");
    } else {
      authors = resolveLink(root.creator, graph);
    }
  }

  const publisherValue = root.publisher || root.sdPublisher;
  const publisher = resolveLink(publisherValue, graph);

  let doi;
  const identifiers = Array.isArray(root.identifier)
    ? root.identifier
    : root.identifier
    ? [root.identifier]
    : [];
  const doiObject = identifiers.find(
    (id: any) =>
      typeof id === "object" && id !== null && (id as any).propertyID === "doi"
  );
  if (doiObject) {
    doi = (doiObject as any).value || (doiObject as any)["@id"];
  } else {
    const doiString = identifiers.find(
      (id: any) =>
        typeof id === "string" &&
        (id.startsWith("https://doi.org/") || id.startsWith("doi:"))
    );
    if (doiString) doi = doiString;
  }
  if (
    doi &&
    typeof doi === "string" &&
    !doi.startsWith("https://doi.org/") &&
    !doi.startsWith("doi:")
  ) {
    doi = `https://doi.org/${doi.replace(/^doi:\s*/, "")}`;
  }

  let license_value = "";
  if (typeof root.license === "string") {
    license_value = root.license;
  } else if (
    typeof root.license === "object" &&
    root.license !== null &&
    root.license["@id"]
  ) {
    license_value = root.license["@id"];
  }

  let related_publications: string[] = [];
  if (root.associatedPublication) {
    const pubs = Array.isArray(root.associatedPublication)
      ? root.associatedPublication
      : [root.associatedPublication];
    related_publications = pubs
      .map((pub: any) => {
        if (typeof pub === "string") return pub;
        if (typeof pub === "object" && pub !== null) {
          return pub["@id"] || pub.citation || pub.name || JSON.stringify(pub);
        }
        return String(pub);
      })
      .filter(Boolean);
  }

  let completeness: string | undefined;
  let human_subject_value: string | boolean | undefined;
  const additionalCustomProperties: Array<{
    name: string;
    value: string | string[];
  }> = [];

  if (root.additionalProperty && Array.isArray(root.additionalProperty)) {
    root.additionalProperty.forEach((p: any) => {
      if (p.name && p.value !== undefined && p.value !== null) {
        if (p.name === "Completeness") {
          completeness = String(p.value);
        } else if (
          p.name === "Human Subject" ||
          p.name === "Human Subject Data"
        ) {
          if (typeof p.value === "string") {
            if (p.value.toLowerCase() === "true") human_subject_value = true;
            else if (p.value.toLowerCase() === "false")
              human_subject_value = false;
            else human_subject_value = p.value;
          } else if (typeof p.value === "boolean") {
            human_subject_value = p.value;
          } else {
            human_subject_value = String(p.value);
          }
        } else {
          additionalCustomProperties.push({ name: p.name, value: p.value });
        }
      }
    });
  }

  let keywordsValue = root.keywords;
  if (typeof keywordsValue === "string") {
    keywordsValue = keywordsValue
      .split(/[,;]\s*/)
      .map((k: string) => k.trim())
      .filter((k: string) => k);
  } else if (Array.isArray(keywordsValue)) {
    keywordsValue = keywordsValue
      .map((k: any) => String(k).trim())
      .filter((k: string) => k);
  }

  return {
    title: root.name || root.headline || "Untitled",
    version: root.version || undefined,
    id_value: root["@id"] || "N/A",
    doi,
    externalUrl: root.url || undefined,
    contentUrl: root.contentUrl || undefined,
    release_date:
      root.datePublished || root.dateCreated || root.dateModified || undefined,
    content_size: root.contentSize || undefined,
    description: root.description || root.abstract || undefined,
    authors: authors || undefined,
    publisher: publisher || undefined,
    principal_investigator:
      root.principalInvestigator || (root.PI as any)?.name || undefined,
    contact_email: root.contactPoint?.email || root.contactEmail || undefined,
    license_value: license_value || undefined,
    keywords: keywordsValue,
    citation: root.citation || undefined,
    human_subject: human_subject_value,
    funding: root.funder
      ? Array.isArray(root.funder)
        ? root.funder.map((f: any) => (f as any).name || String(f)).join("; ")
        : (root.funder as any).name || String(root.funder)
      : undefined,
    completeness: completeness || undefined,
    related_publications:
      related_publications.length > 0 ? related_publications : undefined,
    copyright:
      root.copyrightNotice ||
      root.copyrightHolder?.name ||
      (root.copyrightHolder && typeof root.copyrightHolder === "string"
        ? root.copyrightHolder
        : undefined) ||
      undefined,
    notebookUrl: root.notebookUrl || undefined,
    additionalCustomProperties:
      additionalCustomProperties.length > 0
        ? additionalCustomProperties
        : undefined,
  };
};

export interface RAIData {
  dataUseCases?: string;
  dataLimitations?: string;
  dataBiases?: string;
  dataMaintenancePlan?: string;
}

export const processRAI = (metadata: Metadata): RAIData => {
  const graph = (metadata["@graph"] as RawGraphEntity[]) || [];
  const root = findRootEntity(graph);
  if (!root) return {};

  return {
    dataUseCases: root["rai:dataUseCases"] || undefined,
    dataLimitations: root["rai:dataLimitations"] || undefined,
    dataBiases: root["rai:dataBiases"] || undefined,
    dataMaintenancePlan: root["rai:dataMaintenancePlan"] || undefined,
  };
};
