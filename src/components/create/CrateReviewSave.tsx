import React, { useMemo, useState, useCallback } from "react";
import styled from "styled-components";
import { RawGraphEntity } from "../../types";
import { buildRoCrateMetadata } from "../../utils/autoFillMetadata";

interface CrateReviewSaveProps {
  rootMetadata: RawGraphEntity;
  entities: RawGraphEntity[];
  onBack: () => void;
  onSaved: () => void;
}

const CrateReviewSave: React.FC<CrateReviewSaveProps> = ({
  rootMetadata,
  entities,
  onBack,
  onSaved,
}) => {
  const [viewMode, setViewMode] = useState<"table" | "json">("table");

  const fullMetadata = useMemo(
    () => buildRoCrateMetadata(rootMetadata, entities),
    [rootMetadata, entities]
  );

  const datasets = useMemo(
    () =>
      entities.filter(
        (e) =>
          String(e["@type"]).includes("Dataset") ||
          e["@type"] === "https://w3id.org/EVI#Dataset"
      ),
    [entities]
  );

  const software = useMemo(
    () =>
      entities.filter(
        (e) =>
          String(e["@type"]).includes("Software") ||
          e["@type"] === "https://w3id.org/EVI#Software"
      ),
    [entities]
  );

  const computations = useMemo(
    () =>
      entities.filter(
        (e) =>
          String(e["@type"]).includes("Computation") ||
          e["@type"] === "https://w3id.org/EVI#Computation"
      ),
    [entities]
  );

  const handleSave = useCallback(async () => {
    const jsonStr = JSON.stringify(fullMetadata, null, 2);

    // Try File System Access API first
    if ("showSaveFilePicker" in window) {
      try {
        const handle = await (window as any).showSaveFilePicker({
          suggestedName: "ro-crate-metadata.json",
          types: [
            {
              description: "JSON files",
              accept: { "application/json": [".json"] },
            },
          ],
        });
        const writable = await handle.createWritable();
        await writable.write(jsonStr);
        await writable.close();
        onSaved();
        return;
      } catch (err: any) {
        // User cancelled the picker, or API failed
        if (err.name === "AbortError") return;
      }
    }

    // Fallback: standard download
    const blob = new Blob([jsonStr], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "ro-crate-metadata.json";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    onSaved();
  }, [fullMetadata, onSaved]);

  return (
    <Container>
      <SectionTitle>Review RO-Crate</SectionTitle>

      <ViewToggle>
        <ToggleButton
          $active={viewMode === "table"}
          onClick={() => setViewMode("table")}
        >
          Summary
        </ToggleButton>
        <ToggleButton
          $active={viewMode === "json"}
          onClick={() => setViewMode("json")}
        >
          JSON-LD
        </ToggleButton>
      </ViewToggle>

      {viewMode === "table" ? (
        <>
          <Card>
            <CardTitle>RO-Crate Root</CardTitle>
            <MetaRow>
              <MetaKey>Name</MetaKey>
              <MetaValue>{String(rootMetadata.name || "")}</MetaValue>
            </MetaRow>
            <MetaRow>
              <MetaKey>Description</MetaKey>
              <MetaValue>{String(rootMetadata.description || "")}</MetaValue>
            </MetaRow>
            <MetaRow>
              <MetaKey>Author</MetaKey>
              <MetaValue>{String(rootMetadata.author || "")}</MetaValue>
            </MetaRow>
            <MetaRow>
              <MetaKey>License</MetaKey>
              <MetaValue>{String(rootMetadata.license || "")}</MetaValue>
            </MetaRow>
            <MetaRow>
              <MetaKey>Keywords</MetaKey>
              <MetaValue>
                {Array.isArray(rootMetadata.keywords)
                  ? (rootMetadata.keywords as string[]).join(", ")
                  : String(rootMetadata.keywords || "")}
              </MetaValue>
            </MetaRow>
          </Card>

          {datasets.length > 0 && (
            <Card>
              <CardTitle>Datasets ({datasets.length})</CardTitle>
              <Table>
                <thead>
                  <tr>
                    <Th>Name</Th>
                    <Th>Format</Th>
                    <Th>Content URL</Th>
                  </tr>
                </thead>
                <tbody>
                  {datasets.map((d) => (
                    <tr key={d["@id"]}>
                      <Td>{String(d.name || "")}</Td>
                      <Td>{String(d.format || "")}</Td>
                      <Td>{String(d.contentUrl || "")}</Td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </Card>
          )}

          {software.length > 0 && (
            <Card>
              <CardTitle>Software ({software.length})</CardTitle>
              <Table>
                <thead>
                  <tr>
                    <Th>Name</Th>
                    <Th>Format</Th>
                    <Th>Content URL</Th>
                  </tr>
                </thead>
                <tbody>
                  {software.map((s) => (
                    <tr key={s["@id"]}>
                      <Td>{String(s.name || "")}</Td>
                      <Td>{String(s.fileFormat || s.format || "")}</Td>
                      <Td>{String(s.contentUrl || "")}</Td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </Card>
          )}

          {computations.length > 0 && (
            <Card>
              <CardTitle>Computations ({computations.length})</CardTitle>
              <Table>
                <thead>
                  <tr>
                    <Th>Name</Th>
                    <Th>Run By</Th>
                    <Th>Date</Th>
                  </tr>
                </thead>
                <tbody>
                  {computations.map((c) => (
                    <tr key={c["@id"]}>
                      <Td>{String(c.name || "")}</Td>
                      <Td>{String(c.runBy || "")}</Td>
                      <Td>{String(c.dateCreated || "")}</Td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </Card>
          )}
        </>
      ) : (
        <JsonPanel>
          <pre>{JSON.stringify(fullMetadata, null, 2)}</pre>
        </JsonPanel>
      )}

      <ButtonRow>
        <BackButton onClick={onBack}>Back</BackButton>
        <SaveButton onClick={handleSave}>Save RO-Crate</SaveButton>
      </ButtonRow>
    </Container>
  );
};

const Container = styled.div``;

const SectionTitle = styled.h2`
  color: ${({ theme }) => theme.colors.primary};
  margin-bottom: ${({ theme }) => theme.spacing.md};
`;

const ViewToggle = styled.div`
  display: flex;
  gap: 4px;
  margin-bottom: ${({ theme }) => theme.spacing.lg};
`;

const ToggleButton = styled.button<{ $active: boolean }>`
  padding: 8px 20px;
  font-weight: 600;
  font-size: 0.9rem;
  border: 1px solid ${({ theme }) => theme.colors.primary};
  background: ${({ $active, theme }) =>
    $active ? theme.colors.primary : "transparent"};
  color: ${({ $active, theme }) =>
    $active ? "white" : theme.colors.primary};
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.15s;

  &:hover {
    background: ${({ $active, theme }) =>
      $active ? theme.colors.primaryLight : "rgba(0, 95, 115, 0.05)"};
  }
`;

const Card = styled.div`
  background: ${({ theme }) => theme.colors.surface};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.borderRadius};
  padding: ${({ theme }) => theme.spacing.md};
  margin-bottom: ${({ theme }) => theme.spacing.md};
`;

const CardTitle = styled.h3`
  color: ${({ theme }) => theme.colors.primary};
  margin: 0 0 ${({ theme }) => theme.spacing.sm} 0;
  font-size: 1rem;
`;

const MetaRow = styled.div`
  display: grid;
  grid-template-columns: 120px 1fr;
  gap: ${({ theme }) => theme.spacing.sm};
  padding: 4px 0;
  font-size: 0.9rem;

  &:not(:last-child) {
    border-bottom: 1px solid ${({ theme }) => theme.colors.backgroundAlt};
  }
`;

const MetaKey = styled.div`
  font-weight: 600;
  color: ${({ theme }) => theme.colors.text};
`;

const MetaValue = styled.div`
  color: ${({ theme }) => theme.colors.textSecondary};
  word-break: break-word;
`;

const Table = styled.table`
  width: 100%;
  border-collapse: collapse;
`;

const Th = styled.th`
  text-align: left;
  padding: 8px;
  font-size: 0.85rem;
  color: ${({ theme }) => theme.colors.textSecondary};
  border-bottom: 2px solid ${({ theme }) => theme.colors.border};
`;

const Td = styled.td`
  padding: 8px;
  font-size: 0.85rem;
  color: ${({ theme }) => theme.colors.text};
  border-bottom: 1px solid ${({ theme }) => theme.colors.backgroundAlt};
  word-break: break-all;
`;

const JsonPanel = styled.div`
  background: ${({ theme }) => theme.colors.backgroundAlt};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.borderRadius};
  padding: ${({ theme }) => theme.spacing.md};
  overflow-x: auto;
  max-height: 600px;
  overflow-y: auto;

  pre {
    margin: 0;
    font-size: 0.8rem;
    white-space: pre-wrap;
  }
`;

const ButtonRow = styled.div`
  display: flex;
  justify-content: space-between;
  margin-top: ${({ theme }) => theme.spacing.xl};
`;

const BackButton = styled.button`
  padding: 12px 28px;
  font-weight: 600;
  color: ${({ theme }) => theme.colors.primary};
  background: transparent;
  border: 2px solid ${({ theme }) => theme.colors.primary};
  border-radius: ${({ theme }) => theme.borderRadius};
  cursor: pointer;

  &:hover {
    background-color: ${({ theme }) => theme.colors.primary};
    color: white;
  }
`;

const SaveButton = styled.button`
  padding: 12px 28px;
  font-weight: 600;
  font-size: 1.05rem;
  color: white;
  background-color: ${({ theme }) => theme.colors.success};
  border: none;
  border-radius: ${({ theme }) => theme.borderRadius};
  cursor: pointer;

  &:hover {
    background-color: #368b5e;
  }
`;

export default CrateReviewSave;
