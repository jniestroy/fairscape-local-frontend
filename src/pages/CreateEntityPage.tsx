import React, { useState, useEffect, useCallback } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import styled from "styled-components";
import { useRoCrates } from "../context/RoCrateContext";
import EditFormManager from "../components/Forms/EditFormManager";
import FilePicker from "../components/Forms/FilePicker";
import {
  FormConfig,
  initializeFormFromConfig,
  validateRequiredFields,
} from "../utils/formUtils";
import { generateArkId } from "../utils/arkIdGenerator";
import {
  transformFormDataToPayload,
  getEntitySchemaType,
  getAdditionalType,
} from "../utils/payloadTransformers";
import { addEntityToRoCrate } from "../utils/roCrateOperations";
import { validateEntity } from "../utils/validation";
import { RawGraphEntity } from "../types";
import { findRootEntity } from "../utils/parseRoCrate";

import datasetEditConfig from "../config/forms/datasetEditConfig.json";
import softwareEditConfig from "../config/forms/softwareEditConfig.json";
import computationEditConfig from "../config/forms/computationEditConfig.json";

type EntityType = "dataset" | "software" | "computation";

const configMap: Record<EntityType, FormConfig> = {
  dataset: datasetEditConfig as unknown as FormConfig,
  software: softwareEditConfig as unknown as FormConfig,
  computation: computationEditConfig as unknown as FormConfig,
};

const CreateEntityPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { crates, updateCrateMetadata } = useRoCrates();

  const crateIndex = parseInt(searchParams.get("crateIndex") || "0", 10);
  const entityType = (searchParams.get("type") || "dataset") as EntityType;

  const crate = crates[crateIndex];
  const config = configMap[entityType];

  const [formData, setFormData] = useState<Record<string, unknown>>({});
  const [selectedFilePath, setSelectedFilePath] = useState("");
  const [errors, setErrors] = useState<string[]>([]);

  useEffect(() => {
    if (!config) return;

    const initialFormData = initializeFormFromConfig(config, entityType);

    // Pre-fill from parent crate root metadata
    if (crate?.metadata) {
      const graph = (crate.metadata["@graph"] as RawGraphEntity[]) || [];
      const root = findRootEntity(graph);
      if (root) {
        if (root.author) {
          initialFormData.author = Array.isArray(root.author)
            ? (root.author as string[]).join(", ")
            : root.author;
        }
        if (root.license) {
          initialFormData.license = root.license;
        }
        if (root.keywords && Array.isArray(root.keywords)) {
          initialFormData.keywords = (root.keywords as string[]).join(", ");
        }
      }
    }

    const today = new Date().toISOString().split("T")[0];
    if (!initialFormData.datePublished)
      initialFormData.datePublished = today;
    if (!initialFormData.dateCreated) initialFormData.dateCreated = today;
    if (!initialFormData.dateModified) initialFormData.dateModified = today;

    setFormData(initialFormData);
  }, [config, entityType, crate]);

  const handleFieldChange = useCallback(
    (fieldName: string, value: unknown) => {
      setFormData((prev) => {
        const updated = { ...prev, [fieldName]: value };
        if (fieldName === "name") {
          updated["@id"] = generateArkId(entityType, value as string);
        }
        return updated;
      });
    },
    [entityType]
  );

  const handleFileSelect = useCallback(
    (
      relativePath: string,
      fileMetadata: {
        name: string;
        dataFormat: string;
        contentSize: string;
      }
    ) => {
      setSelectedFilePath(relativePath);
      setFormData((prev) => ({
        ...prev,
        contentUrl: relativePath,
        name: (prev.name as string) || fileMetadata.name,
        format: (prev.format as string) || fileMetadata.dataFormat,
        fileFormat: (prev.fileFormat as string) || fileMetadata.dataFormat,
        contentSize: (prev.contentSize as string) || fileMetadata.contentSize,
        "@id":
          (prev.name as string)
            ? prev["@id"]
            : generateArkId(entityType, fileMetadata.name || ""),
      }));
    },
    [entityType]
  );

  const handleSave = useCallback(() => {
    if (!config || !crate) return;

    const missingFields = validateRequiredFields(formData, config);
    if (missingFields.length > 0) {
      setErrors([`Missing required fields: ${missingFields.join(", ")}`]);
      return;
    }

    const transformedData = transformFormDataToPayload(entityType, formData);

    const newEntity: RawGraphEntity = {
      "@id": formData["@id"] as string,
      "@type": getEntitySchemaType(entityType),
      additionalType: getAdditionalType(entityType),
      ...transformedData,
    };

    // Remove @id from the spread since we set it explicitly
    delete (newEntity as Record<string, unknown>)["@id"];
    newEntity["@id"] = formData["@id"] as string;

    // AJV validation
    const validation = validateEntity(entityType, newEntity);
    if (!validation.valid) {
      setErrors(validation.errors);
      return;
    }

    const updatedMetadata = addEntityToRoCrate(crate.metadata, newEntity);
    updateCrateMetadata(crateIndex, updatedMetadata);

    // Trigger download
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

    navigate(`/view/${crateIndex}`);
  }, [config, crate, formData, entityType, crateIndex, updateCrateMetadata, navigate]);

  const handleCancel = useCallback(() => {
    navigate(`/view/${crateIndex}`);
  }, [navigate, crateIndex]);

  if (!crate) {
    return (
      <PageContainer>
        <ErrorBox>
          No RO-Crate loaded at this index. Please go back to the dashboard.
        </ErrorBox>
        <BackButton onClick={() => navigate("/")}>
          &larr; Back to Dashboard
        </BackButton>
      </PageContainer>
    );
  }

  if (!config) {
    return (
      <PageContainer>
        <ErrorBox>Unknown entity type: {entityType}</ErrorBox>
        <BackButton onClick={handleCancel}>
          &larr; Back to RO-Crate
        </BackButton>
      </PageContainer>
    );
  }

  const showFilePicker =
    entityType === "dataset" || entityType === "software";

  return (
    <PageContainer>
      <BackButton onClick={handleCancel}>
        &larr; Back to RO-Crate
      </BackButton>

      <Container>
        <Header>
          <PageTitle>
            Create{" "}
            {entityType.charAt(0).toUpperCase() + entityType.slice(1)}
          </PageTitle>
          <CrateInfo>
            Adding to: {crate.filePath}
          </CrateInfo>
        </Header>

        <FormContent>
          {showFilePicker && (
            <FilePicker
              crateFilePath={crate.filePath}
              onFileSelect={handleFileSelect}
              selectedPath={selectedFilePath}
            />
          )}

          <EditFormManager
            config={config}
            formData={formData}
            onFieldChange={handleFieldChange}
          />

          {errors.length > 0 && (
            <ErrorContainer>
              {errors.map((err, i) => (
                <ErrorMessage key={i}>{err}</ErrorMessage>
              ))}
            </ErrorContainer>
          )}
        </FormContent>

        <ButtonRow>
          <Button $variant="secondary" onClick={handleCancel}>
            Cancel
          </Button>
          <Button onClick={handleSave}>
            Create {entityType.charAt(0).toUpperCase() + entityType.slice(1)}
          </Button>
        </ButtonRow>
      </Container>
    </PageContainer>
  );
};

const PageContainer = styled.div`
  padding: 20px;
  max-width: 1000px;
  margin: 0 auto;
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
  color: ${({ theme }) => theme.colors.primary};
  margin: 0 0 4px 0;
`;

const CrateInfo = styled.div`
  font-size: 0.85rem;
  color: ${({ theme }) => theme.colors.textSecondary};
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

const FormContent = styled.div`
  margin-bottom: ${({ theme }) => theme.spacing.lg};
`;

const ButtonRow = styled.div`
  display: flex;
  gap: ${({ theme }) => theme.spacing.md};
  justify-content: flex-end;
  margin-top: ${({ theme }) => theme.spacing.lg};
  padding-top: ${({ theme }) => theme.spacing.lg};
  border-top: 1px solid ${({ theme }) => theme.colors.border};
`;

const Button = styled.button<{ $variant?: "primary" | "secondary" }>`
  padding: 10px 20px;
  font-weight: 600;
  border-radius: ${({ theme }) => theme.borderRadius};
  border: 1px solid
    ${({ theme, $variant }) =>
      $variant === "secondary" ? theme.colors.border : "transparent"};
  background-color: ${({ theme, $variant }) =>
    $variant === "secondary" ? theme.colors.surface : theme.colors.primary};
  color: ${({ theme, $variant }) =>
    $variant === "secondary" ? theme.colors.text : "white"};
  cursor: pointer;

  &:hover {
    background-color: ${({ theme, $variant }) =>
      $variant === "secondary"
        ? theme.colors.backgroundHover
        : theme.colors.primaryLight};
  }
`;

const ErrorBox = styled.div`
  color: ${({ theme }) => theme.colors.error};
  padding: ${({ theme }) => theme.spacing.md};
  background-color: #fef2f2;
  border: 1px solid ${({ theme }) => theme.colors.error};
  border-radius: ${({ theme }) => theme.borderRadius};
  margin-bottom: ${({ theme }) => theme.spacing.md};
`;

const ErrorContainer = styled.div`
  margin-top: ${({ theme }) => theme.spacing.md};
  padding: ${({ theme }) => theme.spacing.sm} ${({ theme }) => theme.spacing.md};
  background-color: #fef2f2;
  border: 1px solid ${({ theme }) => theme.colors.error};
  border-radius: ${({ theme }) => theme.borderRadius};
`;

const ErrorMessage = styled.div`
  color: ${({ theme }) => theme.colors.error};
  font-size: 0.85rem;
  padding: 2px 0;
`;

export default CreateEntityPage;
