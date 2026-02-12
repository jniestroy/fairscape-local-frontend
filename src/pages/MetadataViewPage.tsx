import React, { useMemo, useState, useCallback } from "react";
import styled from "styled-components";
import { useParams, useNavigate } from "react-router-dom";
import { useRoCrates } from "../context/RoCrateContext";
import { MetadataProperty, RawGraphEntity, TabConfig, EntityItem } from "../types";
import {
  processOverview,
  processRAI,
  OverviewData,
  RAIData,
} from "../utils/metadataProcessing";
import { findRootEntity, categorizeEntities } from "../utils/parseRoCrate";
import { updateEntityInRoCrate } from "../utils/roCrateOperations";
import ConfigurableMetadataTable from "../components/MetadataDisplay/ConfigurableMetadataTable";
import RAISection from "../components/MetadataDisplay/RAISection";
import AdditionalPropertiesSection from "../components/MetadataDisplay/AdditionalPropertiesSection";
import TabsSection from "../components/MetadataDisplay/TabsSection";
import EntityTable from "../components/MetadataDisplay/EntityTable";
import AIReadyPlaceholder from "../components/MetadataDisplay/AIReadyPlaceholder";
import EntityEditModal from "../components/EntityEditModal";
import Alert from "../components/common/Alert";

type EntityType = "dataset" | "software" | "computation" | "rocrate";

const PageContainer = styled.div`
  display: flex;
  gap: 30px;
  padding: 20px 0;
`;

const ContentWrapper = styled.div`
  flex: 1;
  min-width: 0;
`;

const Container = styled.div`
  background-color: white;
  box-shadow: 0 0 10px rgba(0, 0, 0, 0.1);
  border-radius: 8px;
  padding: 20px;
`;

const Header = styled.header`
  margin-bottom: 20px;
  border-bottom: 2px solid ${({ theme }) => theme.colors.primary};
  padding-bottom: 15px;
`;

const PageTitle = styled.h1`
  font-size: 24px;
  margin-bottom: 5px;
  color: ${({ theme }) => theme.colors.primary};
`;

const VersionInfo = styled.div`
  color: ${({ theme }) => theme.colors.textSecondary};
`;

const Description = styled.p`
  color: ${({ theme }) => theme.colors.text};
  line-height: 1.6;
  margin-bottom: ${({ theme }) => theme.spacing.lg};
`;

const Sidebar = styled.aside`
  width: 220px;
  flex-shrink: 0;
`;

const SidebarCard = styled.div`
  background-color: ${({ theme }) => theme.colors.surface};
  border-radius: ${({ theme }) => theme.borderRadius};
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  padding: ${({ theme }) => theme.spacing.md};
  position: sticky;
  top: 20px;
`;

const SidebarTitle = styled.h3`
  font-size: 14px;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  color: ${({ theme }) => theme.colors.textSecondary};
  margin-bottom: ${({ theme }) => theme.spacing.md};
`;

const SidebarButton = styled.button<{ $active?: boolean; $disabled?: boolean }>`
  display: block;
  width: 100%;
  text-align: left;
  padding: 10px 12px;
  margin-bottom: 4px;
  border: none;
  border-radius: 4px;
  background-color: ${({ theme, $active }) =>
    $active ? theme.colors.primary : "transparent"};
  color: ${({ theme, $active, $disabled }) =>
    $disabled
      ? theme.colors.textSecondary
      : $active
      ? "white"
      : theme.colors.text};
  font-weight: ${({ $active }) => ($active ? "600" : "400")};
  cursor: ${({ $disabled }) => ($disabled ? "not-allowed" : "pointer")};
  opacity: ${({ $disabled }) => ($disabled ? 0.5 : 1)};

  &:hover {
    background-color: ${({ theme, $active, $disabled }) =>
      $disabled
        ? "transparent"
        : $active
        ? theme.colors.primary
        : theme.colors.backgroundHover};
  }
`;

const BackButton = styled.button`
  background: none;
  border: none;
  color: ${({ theme }) => theme.colors.primary};
  font-size: 0.95rem;
  cursor: pointer;
  padding: 0;
  margin-bottom: ${({ theme }) => theme.spacing.md};

  &:hover {
    text-decoration: underline;
  }
`;

const Footer = styled.footer`
  margin-top: 30px;
  padding: 20px;
  background-color: ${({ theme }) => theme.colors.background};
  border-top: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: 5px;
  font-size: 14px;
  color: ${({ theme }) => theme.colors.textSecondary};
  text-align: center;

  a {
    color: ${({ theme }) => theme.colors.primary};
    text-decoration: none;
  }
  a:hover {
    text-decoration: underline;
  }
`;

type ViewType = "metadata" | "ai-ready";

const roCrateMainProperties: MetadataProperty[] = [
  { key: "id_value", name: "Identifier" },
  { key: "doi", name: "DOI" },
  { key: "description", name: "Description" },
  { key: "externalUrl", name: "External URL" },
  { key: "notebookUrl", name: "Notebook URL" },
  { key: "release_date", name: "Date Published" },
  { key: "authors", name: "Author(s)" },
  { key: "publisher", name: "Publisher" },
  { key: "principal_investigator", name: "Principal Investigator" },
  { key: "contact_email", name: "Contact Email" },
  { key: "license_value", name: "License" },
  { key: "copyright", name: "Copyright" },
  { key: "content_size", name: "Content Size" },
  { key: "keywords", name: "Keywords" },
  { key: "citation", name: "Citation" },
  { key: "human_subject", name: "Human Subject Data" },
  { key: "funding", name: "Funding" },
  { key: "completeness", name: "Completeness" },
  { key: "related_publications", name: "Related Publications" },
];

const detectEntityType = (entity: RawGraphEntity): EntityType => {
  const types = Array.isArray(entity["@type"])
    ? entity["@type"]
    : typeof entity["@type"] === "string"
    ? [entity["@type"]]
    : [];

  for (const t of types) {
    if (t.includes("Dataset") || t === "https://w3id.org/EVI#Dataset")
      return "dataset";
    if (
      t.includes("Software") ||
      t === "https://w3id.org/EVI#Software" ||
      t === "SoftwareApplication" ||
      t === "SoftwareSourceCode"
    )
      return "software";
    if (
      t.includes("Computation") ||
      t === "https://w3id.org/EVI#Computation" ||
      t === "ComputationalWorkflow"
    )
      return "computation";
    if (t.includes("ROCrate") || t === "https://w3id.org/EVI#ROCrate")
      return "rocrate";
  }

  return "dataset"; // fallback
};

const MetadataViewPage: React.FC = () => {
  const { index } = useParams<{ index: string }>();
  const navigate = useNavigate();
  const { crates, updateCrateMetadata } = useRoCrates();
  const [view, setView] = useState<ViewType>("metadata");
  const [editingEntity, setEditingEntity] = useState<{
    entity: RawGraphEntity;
    type: EntityType;
  } | null>(null);
  const [activeTab, setActiveTab] = useState<string>("");

  const crateIndex = parseInt(index || "0", 10);
  const crate = crates[crateIndex];

  const metadata = crate?.metadata;

  const overviewData: OverviewData | null = useMemo(
    () => (metadata ? processOverview(metadata) : null),
    [metadata]
  );

  const raiData: RAIData | null = useMemo(
    () => (metadata ? processRAI(metadata) : null),
    [metadata]
  );

  const entities = useMemo(() => {
    if (!metadata || !metadata["@graph"]) return null;
    return categorizeEntities(metadata["@graph"] as RawGraphEntity[]);
  }, [metadata]);

  const tabs: TabConfig[] = useMemo(() => {
    if (!entities) return [];
    const t: TabConfig[] = [];
    if (entities.datasets.length > 0)
      t.push({ id: "datasets", label: "Datasets", count: entities.datasets.length });
    if (entities.software.length > 0)
      t.push({ id: "software", label: "Software", count: entities.software.length });
    if (entities.computations.length > 0)
      t.push({
        id: "computations",
        label: "Computations",
        count: entities.computations.length,
      });
    if (entities.samples.length > 0)
      t.push({ id: "samples", label: "Samples", count: entities.samples.length });
    if (entities.experiments.length > 0)
      t.push({
        id: "experiments",
        label: "Experiments",
        count: entities.experiments.length,
      });
    if (entities.instruments.length > 0)
      t.push({
        id: "instruments",
        label: "Instruments",
        count: entities.instruments.length,
      });
    if (entities.other.length > 0)
      t.push({ id: "other", label: "Other", count: entities.other.length });
    return t;
  }, [entities]);

  // Set first tab active
  useMemo(() => {
    if (tabs.length > 0 && !activeTab) {
      setActiveTab(tabs[0].id);
    }
  }, [tabs, activeTab]);

  const handleDownloadJSON = useCallback(() => {
    if (!metadata) return;
    const blob = new Blob([JSON.stringify(metadata, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "ro-crate-metadata.json";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }, [metadata]);

  const triggerDownload = useCallback(
    (updatedMetadata: Record<string, unknown>) => {
      const blob = new Blob([JSON.stringify(updatedMetadata, null, 2)], {
        type: "application/json",
      });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = "ro-crate-metadata.json";
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    },
    []
  );

  const handleEditRootCrate = useCallback(() => {
    if (!metadata) return;
    const graph = (metadata["@graph"] as RawGraphEntity[]) || [];
    const root = findRootEntity(graph);
    if (root) {
      setEditingEntity({ entity: root, type: "rocrate" });
    }
  }, [metadata]);

  const handleEditEntityById = useCallback(
    (entityId: string) => {
      if (!metadata) return;
      const graph = (metadata["@graph"] as RawGraphEntity[]) || [];
      const entity = graph.find((e) => e["@id"] === entityId);
      if (entity) {
        const type = detectEntityType(entity);
        setEditingEntity({ entity, type });
      }
    },
    [metadata]
  );

  const handleSaveEntityEdit = useCallback(
    (updatedEntity: RawGraphEntity) => {
      if (!metadata) return;
      const updatedMetadata = updateEntityInRoCrate(metadata, updatedEntity);
      updateCrateMetadata(crateIndex, updatedMetadata);
      setEditingEntity(null);
      triggerDownload(updatedMetadata);
    },
    [metadata, crateIndex, updateCrateMetadata, triggerDownload]
  );

  const getActiveTabItems = (): EntityItem[] => {
    if (!entities) return [];
    switch (activeTab) {
      case "datasets": return entities.datasets;
      case "software": return entities.software;
      case "computations": return entities.computations;
      case "samples": return entities.samples;
      case "experiments": return entities.experiments;
      case "instruments": return entities.instruments;
      case "other": return entities.other;
      default: return [];
    }
  };

  const getActiveTabHeaders = (): string[] => {
    switch (activeTab) {
      case "datasets":
      case "software":
        return ["Name", "Description", "Access", "Release Date"];
      case "computations":
        return ["Name", "Description", "Access", "Date Created"];
      case "samples":
        return ["Name", "Description", "Identifier", "Date Created"];
      case "experiments":
        return ["Name", "Description", "Type", "Date Created"];
      case "instruments":
        return ["Name", "Description", "Manufacturer", "Date Created"];
      case "other":
        return ["Name", "Description", "@id", "Type"];
      default:
        return ["Name", "Description", "Access", "Date"];
    }
  };

  if (!crate) {
    return (
      <div style={{ padding: "20px" }}>
        <Alert
          type="error"
          title="Crate Not Found"
          message="No RO-Crate loaded at this index. Please go back to the dashboard and open a directory first."
        />
        <BackButton onClick={() => navigate("/")}>
          &larr; Back to Dashboard
        </BackButton>
      </div>
    );
  }

  return (
    <>
      <PageContainer>
        <ContentWrapper>
          <BackButton onClick={() => navigate("/")}>
            &larr; Back to Dashboard
          </BackButton>

          <Container>
            <Header>
              <PageTitle>{overviewData?.title || "Untitled"}</PageTitle>
              {overviewData?.version && (
                <VersionInfo>Version: {overviewData.version}</VersionInfo>
              )}
            </Header>

            {overviewData?.description && view === "metadata" && (
              <Description>{overviewData.description}</Description>
            )}

            {view === "metadata" && (
              <>
                {overviewData && (
                  <ConfigurableMetadataTable
                    title="RO-Crate Details"
                    data={overviewData}
                    properties={roCrateMainProperties}
                  />
                )}

                {raiData && <RAISection raiData={raiData} />}

                {overviewData?.additionalCustomProperties && (
                  <AdditionalPropertiesSection
                    properties={overviewData.additionalCustomProperties}
                  />
                )}

                {tabs.length > 0 && (
                  <>
                    <TabsSection
                      tabs={tabs}
                      activeTab={activeTab}
                      onTabChange={setActiveTab}
                    />
                    <EntityTable
                      items={getActiveTabItems()}
                      headers={getActiveTabHeaders()}
                      onEditEntity={handleEditEntityById}
                    />
                  </>
                )}

                {tabs.length === 0 && overviewData && (
                  <Alert
                    type="info"
                    message="This RO-Crate contains metadata but no categorized data entities (Datasets, Software, etc.) were found in the graph."
                  />
                )}
              </>
            )}

            {view === "ai-ready" && <AIReadyPlaceholder />}

            <Footer>
              Metadata displayed by FAIRSCAPE Local. Source file:{" "}
              {crate.filePath}
            </Footer>
          </Container>
        </ContentWrapper>

        <Sidebar>
          <SidebarCard>
            <SidebarTitle>Navigation</SidebarTitle>
            <SidebarButton
              $active={view === "metadata"}
              onClick={() => setView("metadata")}
            >
              Metadata
            </SidebarButton>
            <SidebarButton
              $active={view === "ai-ready"}
              onClick={() => setView("ai-ready")}
            >
              AI-Ready Score
            </SidebarButton>

            <SidebarTitle style={{ marginTop: "16px" }}>Actions</SidebarTitle>
            <SidebarButton onClick={handleEditRootCrate}>
              Edit RO-Crate
            </SidebarButton>
            <SidebarButton onClick={handleDownloadJSON}>
              Download JSON
            </SidebarButton>

            <SidebarTitle style={{ marginTop: "16px" }}>
              Create Entity
            </SidebarTitle>
            <SidebarButton
              onClick={() =>
                navigate(`/create?crateIndex=${crateIndex}&type=dataset`)
              }
            >
              + Dataset
            </SidebarButton>
            <SidebarButton
              onClick={() =>
                navigate(`/create?crateIndex=${crateIndex}&type=software`)
              }
            >
              + Software
            </SidebarButton>
            <SidebarButton
              onClick={() =>
                navigate(
                  `/create?crateIndex=${crateIndex}&type=computation`
                )
              }
            >
              + Computation
            </SidebarButton>
          </SidebarCard>
        </Sidebar>
      </PageContainer>

      {editingEntity && (
        <EntityEditModal
          entity={editingEntity.entity}
          entityType={editingEntity.type}
          crateFilePath={crate.filePath}
          onSave={handleSaveEntityEdit}
          onClose={() => setEditingEntity(null)}
        />
      )}
    </>
  );
};

export default MetadataViewPage;
