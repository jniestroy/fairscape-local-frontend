import React, { useState, useCallback, useMemo } from "react";
import styled from "styled-components";
import { RawGraphEntity, DirectoryFile } from "../../types";
import { FormConfig } from "../../utils/formUtils";
import { filterFieldsByVisibility } from "../../utils/filterFieldsByVisibility";
import { generateArkId } from "../../utils/arkIdGenerator";
import EditFormManager from "../Forms/EditFormManager";

import datasetEditConfig from "../../config/forms/datasetEditConfig.json";
import softwareEditConfig from "../../config/forms/softwareEditConfig.json";

interface FileMetadataReviewProps {
  entities: RawGraphEntity[];
  directoryFiles: DirectoryFile[];
  onEntitiesUpdate: (entities: RawGraphEntity[]) => void;
  onContinue: () => void;
  onBack: () => void;
}

const FileMetadataReview: React.FC<FileMetadataReviewProps> = ({
  entities,
  directoryFiles,
  onEntitiesUpdate,
  onContinue,
  onBack,
}) => {
  const [expandedIndex, setExpandedIndex] = useState<number | null>(null);
  const [editFormData, setEditFormData] = useState<Record<string, unknown>>({});
  const [reviewedIndices, setReviewedIndices] = useState<Set<number>>(
    new Set()
  );

  const allReviewed = reviewedIndices.size >= entities.length;

  const getConfigForEntity = useCallback(
    (entity: RawGraphEntity): FormConfig => {
      const type = String(entity["@type"]);
      const isSoftware =
        type.includes("Software") || type === "https://w3id.org/EVI#Software";
      const baseConfig = isSoftware
        ? (softwareEditConfig as unknown as FormConfig)
        : (datasetEditConfig as unknown as FormConfig);
      return filterFieldsByVisibility(baseConfig, "minimal");
    },
    []
  );

  // Build form data from entity, ensuring all config fields are populated
  const buildFormDataFromEntity = useCallback(
    (entity: RawGraphEntity): Record<string, unknown> => {
      const formData: Record<string, unknown> = {};

      // First, populate from config fields to ensure all form fields exist
      const type = String(entity["@type"]);
      const isSoftware =
        type.includes("Software") || type === "https://w3id.org/EVI#Software";
      const baseConfig = isSoftware
        ? (softwareEditConfig as unknown as FormConfig)
        : (datasetEditConfig as unknown as FormConfig);

      baseConfig.sections.forEach((section) => {
        section.fields?.forEach((field) => {
          const val = entity[field.name];
          if (field.name === "keywords" && Array.isArray(val)) {
            formData[field.name] = (val as string[]).join(", ");
          } else if (
            field.type === "identifier_list" &&
            Array.isArray(val)
          ) {
            formData[field.name] = (
              val as Array<{ "@id": string } | string>
            )
              .map((v) => (typeof v === "string" ? v : v["@id"]))
              .join(", ");
          } else {
            formData[field.name] = val ?? "";
          }
        });
      });

      return formData;
    },
    []
  );

  const handleExpand = useCallback(
    (index: number) => {
      if (expandedIndex === index) {
        setExpandedIndex(null);
        return;
      }
      setExpandedIndex(index);
      setEditFormData(buildFormDataFromEntity(entities[index]));
    },
    [expandedIndex, entities, buildFormDataFromEntity]
  );

  const handleFieldChange = useCallback(
    (fieldName: string, value: unknown) => {
      setEditFormData((prev) => {
        const updated = { ...prev, [fieldName]: value };
        if (fieldName === "name" && expandedIndex !== null) {
          const entity = entities[expandedIndex];
          const type = String(entity["@type"]);
          const entityType = type.includes("Software")
            ? "software"
            : "dataset";
          updated["@id"] = generateArkId(entityType, value as string);
        }
        return updated;
      });
    },
    [expandedIndex, entities]
  );

  // Build a set of identifier_list field names from configs
  const identifierListFields = useMemo(() => {
    const fields = new Set<string>();
    [datasetEditConfig, softwareEditConfig].forEach((cfg) => {
      (cfg as unknown as FormConfig).sections.forEach((section) => {
        section.fields?.forEach((field) => {
          if (field.type === "identifier_list") fields.add(field.name);
        });
      });
    });
    return fields;
  }, []);

  const handleSaveEntity = useCallback(() => {
    if (expandedIndex === null) return;

    const entity = entities[expandedIndex];
    const updated: RawGraphEntity = { ...entity };

    for (const [key, value] of Object.entries(editFormData)) {
      if (key === "keywords" && typeof value === "string") {
        updated[key] = value
          .split(",")
          .map((k: string) => k.trim())
          .filter(Boolean);
      } else if (identifierListFields.has(key) && typeof value === "string") {
        const ids = value.split(",").map((v: string) => v.trim()).filter(Boolean);
        updated[key] = ids.length > 0 ? ids.map((id: string) => ({ "@id": id })) : [];
      } else {
        updated[key] = value;
      }
    }

    const newEntities = [...entities];
    newEntities[expandedIndex] = updated;
    onEntitiesUpdate(newEntities);

    // Mark as reviewed
    setReviewedIndices((prev) => {
      const next = new Set(prev);
      next.add(expandedIndex);
      return next;
    });
    setExpandedIndex(null);
  }, [expandedIndex, editFormData, entities, onEntitiesUpdate]);

  const handleConfirmEntity = useCallback(() => {
    // "Confirm" without changes - just mark as reviewed
    if (expandedIndex === null) return;
    setReviewedIndices((prev) => {
      const next = new Set(prev);
      next.add(expandedIndex);
      return next;
    });
    setExpandedIndex(null);
  }, [expandedIndex]);

  const isDataset = (entity: RawGraphEntity) => {
    const t = String(entity["@type"]);
    return t.includes("Dataset") || t === "https://w3id.org/EVI#Dataset";
  };

  const isSoftware = (entity: RawGraphEntity) => {
    const t = String(entity["@type"]);
    return t.includes("Software") || t === "https://w3id.org/EVI#Software";
  };

  const datasets = useMemo(
    () =>
      entities
        .map((e, i) => ({ entity: e, index: i }))
        .filter(({ entity }) => isDataset(entity)),
    [entities]
  );

  const softwareList = useMemo(
    () =>
      entities
        .map((e, i) => ({ entity: e, index: i }))
        .filter(({ entity }) => isSoftware(entity)),
    [entities]
  );

  const unreviewedCount = entities.length - reviewedIndices.size;

  const renderEntityCard = (entity: RawGraphEntity, index: number) => {
    const isExpanded = expandedIndex === index;
    const isReviewed = reviewedIndices.has(index);

    return (
      <EntityCard key={entity["@id"]}>
        <EntityRow
          onClick={() => handleExpand(index)}
          $reviewed={isReviewed}
        >
          <EntitySummary>
            <EntityNameRow>
              <EntityName>{String(entity.name || "Unnamed")}</EntityName>
              <ReviewBadge $reviewed={isReviewed}>
                {isReviewed ? "Reviewed" : "Pending"}
              </ReviewBadge>
            </EntityNameRow>
            <EntityMeta>
              {entity.contentUrl as string} |{" "}
              {(entity.fileFormat || entity.format) as string}
            </EntityMeta>
            {entity.description && (
              <EntityDescription>
                {String(entity.description).substring(0, 120)}
                {String(entity.description).length > 120 ? "..." : ""}
              </EntityDescription>
            )}
          </EntitySummary>
          <ExpandIcon>{isExpanded ? "\u25B2" : "\u25BC"}</ExpandIcon>
        </EntityRow>

        {isExpanded && (
          <EditPanel>
            <EditFormManager
              config={getConfigForEntity(entity)}
              formData={editFormData}
              onFieldChange={handleFieldChange}
            />
            <EditButtonRow>
              <ConfirmButton onClick={handleConfirmEntity}>
                Confirm as-is
              </ConfirmButton>
              <SaveButton onClick={handleSaveEntity}>
                Save Changes
              </SaveButton>
            </EditButtonRow>
          </EditPanel>
        )}
      </EntityCard>
    );
  };

  return (
    <Container>
      <Header>
        <div>
          <SectionTitle>Review File Metadata</SectionTitle>
          <Subtitle>
            {entities.length} files detected ({datasets.length} datasets,{" "}
            {softwareList.length} software).{" "}
            {unreviewedCount > 0 ? (
              <strong>
                Review all {unreviewedCount} remaining file(s) to continue.
              </strong>
            ) : (
              <span>All files reviewed.</span>
            )}
          </Subtitle>
        </div>
      </Header>

      {datasets.length > 0 && (
        <GroupSection>
          <GroupTitle>Datasets ({datasets.length})</GroupTitle>
          {datasets.map(({ entity, index }) => renderEntityCard(entity, index))}
        </GroupSection>
      )}

      {softwareList.length > 0 && (
        <GroupSection>
          <GroupTitle>Software ({softwareList.length})</GroupTitle>
          {softwareList.map(({ entity, index }) =>
            renderEntityCard(entity, index)
          )}
        </GroupSection>
      )}

      <ButtonRow>
        <BackButton onClick={onBack}>Back</BackButton>
        <ContinueButton onClick={onContinue} disabled={!allReviewed}>
          Continue to Computations
          {!allReviewed && ` (${unreviewedCount} remaining)`}
        </ContinueButton>
      </ButtonRow>
    </Container>
  );
};

const Container = styled.div``;

const Header = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: ${({ theme }) => theme.spacing.lg};
  margin-bottom: ${({ theme }) => theme.spacing.lg};

  @media (max-width: 768px) {
    flex-direction: column;
  }
`;

const SectionTitle = styled.h2`
  color: ${({ theme }) => theme.colors.primary};
  margin-bottom: ${({ theme }) => theme.spacing.xs};
`;

const Subtitle = styled.p`
  color: ${({ theme }) => theme.colors.textSecondary};
  font-size: 0.9rem;
  margin: 0;
`;

const GroupSection = styled.div`
  margin-bottom: ${({ theme }) => theme.spacing.lg};
`;

const GroupTitle = styled.h3`
  color: ${({ theme }) => theme.colors.text};
  font-size: 1rem;
  margin-bottom: ${({ theme }) => theme.spacing.sm};
  padding-bottom: ${({ theme }) => theme.spacing.xs};
  border-bottom: 2px solid ${({ theme }) => theme.colors.primary};
`;

const EntityCard = styled.div`
  margin-bottom: 6px;
`;

const EntityRow = styled.div<{ $reviewed: boolean }>`
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px ${({ theme }) => theme.spacing.md};
  background: ${({ theme }) => theme.colors.surface};
  border: 1px solid
    ${({ $reviewed, theme }) =>
      $reviewed ? theme.colors.success : theme.colors.border};
  border-left: 4px solid
    ${({ $reviewed, theme }) =>
      $reviewed ? theme.colors.success : theme.colors.secondary};
  border-radius: 6px;
  cursor: pointer;
  transition: background-color 0.15s;

  &:hover {
    background-color: ${({ theme }) => theme.colors.backgroundHover};
  }
`;

const EntitySummary = styled.div`
  flex: 1;
  min-width: 0;
`;

const EntityNameRow = styled.div`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.sm};
`;

const EntityName = styled.div`
  font-weight: 600;
  color: ${({ theme }) => theme.colors.text};
`;

const ReviewBadge = styled.span<{ $reviewed: boolean }>`
  font-size: 0.7rem;
  font-weight: 600;
  padding: 2px 8px;
  border-radius: 10px;
  color: ${({ $reviewed }) => ($reviewed ? "#1a7a4c" : "#8b6914")};
  background-color: ${({ $reviewed }) =>
    $reviewed ? "#d4edda" : "#fff3cd"};
`;

const EntityMeta = styled.div`
  font-size: 0.8rem;
  color: ${({ theme }) => theme.colors.textSecondary};
  margin-top: 2px;
`;

const EntityDescription = styled.div`
  font-size: 0.8rem;
  color: ${({ theme }) => theme.colors.textSecondary};
  margin-top: 4px;
  font-style: italic;
`;

const ExpandIcon = styled.span`
  color: ${({ theme }) => theme.colors.textSecondary};
  font-size: 0.8rem;
  margin-left: ${({ theme }) => theme.spacing.sm};
  flex-shrink: 0;
`;

const EditPanel = styled.div`
  background: ${({ theme }) => theme.colors.backgroundAlt};
  border: 1px solid ${({ theme }) => theme.colors.primary};
  border-top: none;
  border-radius: 0 0 6px 6px;
  padding: ${({ theme }) => theme.spacing.lg};
`;

const EditButtonRow = styled.div`
  display: flex;
  gap: ${({ theme }) => theme.spacing.md};
  justify-content: flex-end;
  margin-top: ${({ theme }) => theme.spacing.md};
`;

const ConfirmButton = styled.button`
  padding: 8px 20px;
  font-weight: 600;
  color: ${({ theme }) => theme.colors.success};
  background-color: ${({ theme }) => theme.colors.surface};
  border: 2px solid ${({ theme }) => theme.colors.success};
  border-radius: 6px;
  cursor: pointer;

  &:hover {
    background-color: ${({ theme }) => theme.colors.success};
    color: white;
  }
`;

const SaveButton = styled.button`
  padding: 8px 20px;
  font-weight: 600;
  color: white;
  background-color: ${({ theme }) => theme.colors.primary};
  border: none;
  border-radius: 6px;
  cursor: pointer;

  &:hover {
    background-color: ${({ theme }) => theme.colors.primaryLight};
  }
`;

const ButtonRow = styled.div`
  display: flex;
  justify-content: space-between;
  margin-top: ${({ theme }) => theme.spacing.xl};
`;

const BackButton = styled.button`
  padding: 10px 24px;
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

const ContinueButton = styled.button<{ disabled?: boolean }>`
  padding: 10px 24px;
  font-weight: 600;
  color: white;
  background-color: ${({ theme, disabled }) =>
    disabled ? theme.colors.textSecondary : theme.colors.primary};
  border: none;
  border-radius: ${({ theme }) => theme.borderRadius};
  cursor: ${({ disabled }) => (disabled ? "not-allowed" : "pointer")};
  opacity: ${({ disabled }) => (disabled ? 0.6 : 1)};

  &:hover:not(:disabled) {
    background-color: ${({ theme }) => theme.colors.primaryLight};
  }
`;

export default FileMetadataReview;
