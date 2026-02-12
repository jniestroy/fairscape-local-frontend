import React, { useState, useEffect, useCallback } from "react";
import styled from "styled-components";
import EditFormManager from "./Forms/EditFormManager";
import FilePicker from "./Forms/FilePicker";
import {
  FormConfig,
  initializeFormFromEntity,
  validateRequiredFields,
} from "../utils/formUtils";
import {
  transformFormDataToPayload,
  getEntitySchemaType,
  getAdditionalType,
} from "../utils/payloadTransformers";
import { validateEntity } from "../utils/validation";
import { RawGraphEntity } from "../types";

import datasetEditConfig from "../config/forms/datasetEditConfig.json";
import softwareEditConfig from "../config/forms/softwareEditConfig.json";
import computationEditConfig from "../config/forms/computationEditConfig.json";
import rocrateEditConfig from "../config/forms/rocrateEditConfig.json";

type EntityType = "dataset" | "software" | "computation" | "rocrate";

interface EntityEditModalProps {
  entity: RawGraphEntity;
  entityType: EntityType;
  crateFilePath: string;
  onSave: (updatedEntity: RawGraphEntity) => void;
  onClose: () => void;
}

const configMap: Record<string, FormConfig> = {
  dataset: datasetEditConfig as unknown as FormConfig,
  software: softwareEditConfig as unknown as FormConfig,
  computation: computationEditConfig as unknown as FormConfig,
  rocrate: rocrateEditConfig as unknown as FormConfig,
};

const EntityEditModal: React.FC<EntityEditModalProps> = ({
  entity,
  entityType,
  crateFilePath,
  onSave,
  onClose,
}) => {
  const [mode, setMode] = useState<"form" | "json">("form");
  const [formData, setFormData] = useState<Record<string, unknown>>({});
  const [jsonText, setJsonText] = useState("");
  const [selectedFilePath, setSelectedFilePath] = useState("");
  const [errors, setErrors] = useState<string[]>([]);

  const config = configMap[entityType];

  useEffect(() => {
    if (config) {
      const initialFormData = initializeFormFromEntity(entity, config);
      setFormData(initialFormData);
    }
    setJsonText(JSON.stringify(entity, null, 2));

    if (entity.contentUrl && typeof entity.contentUrl === "string") {
      setSelectedFilePath(entity.contentUrl);
    }
  }, [entity, config]);

  const handleFieldChange = useCallback(
    (fieldName: string, value: unknown) => {
      setFormData((prev) => ({ ...prev, [fieldName]: value }));
    },
    []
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
        format: (prev.format as string) || fileMetadata.dataFormat,
        fileFormat: (prev.fileFormat as string) || fileMetadata.dataFormat,
        contentSize: (prev.contentSize as string) || fileMetadata.contentSize,
      }));
    },
    []
  );

  const handleFormSave = useCallback(() => {
    if (!config) return;

    const missingFields = validateRequiredFields(formData, config);
    if (missingFields.length > 0) {
      setErrors([`Missing required fields: ${missingFields.join(", ")}`]);
      return;
    }

    const transformedData = transformFormDataToPayload(entityType, formData);

    const updatedEntity: RawGraphEntity = {
      ...entity,
      ...transformedData,
      "@id": entity["@id"],
      "@type": entity["@type"] || getEntitySchemaType(entityType),
    };

    // Only set additionalType for non-rocrate entities
    if (entityType !== "rocrate") {
      updatedEntity.additionalType = getAdditionalType(entityType);
    }

    // Run AJV validation for non-rocrate types
    if (entityType !== "rocrate") {
      const validation = validateEntity(entityType, updatedEntity);
      if (!validation.valid) {
        setErrors(validation.errors);
        return;
      }
    }

    setErrors([]);
    onSave(updatedEntity);
  }, [config, formData, entity, entityType, onSave]);

  const handleJsonSave = useCallback(() => {
    try {
      const parsed = JSON.parse(jsonText);
      setErrors([]);
      onSave(parsed as RawGraphEntity);
    } catch (e: unknown) {
      setErrors([`Invalid JSON: ${(e as Error).message}`]);
    }
  }, [jsonText, onSave]);

  const showFilePicker =
    entityType === "dataset" || entityType === "software";

  return (
    <Overlay onClick={onClose}>
      <ModalContainer onClick={(e) => e.stopPropagation()}>
        <ModalHeader>
          <ModalTitle>
            Edit{" "}
            {entityType.charAt(0).toUpperCase() + entityType.slice(1)}
          </ModalTitle>
          <HeaderActions>
            <ModeToggle
              $active={mode === "form"}
              onClick={() => setMode("form")}
            >
              Form
            </ModeToggle>
            <ModeToggle
              $active={mode === "json"}
              onClick={() => {
                // Sync form data to JSON when switching to JSON mode
                if (mode === "form" && config) {
                  const transformed = transformFormDataToPayload(
                    entityType,
                    formData
                  );
                  const preview = {
                    ...entity,
                    ...transformed,
                    "@id": entity["@id"],
                    "@type":
                      entity["@type"] || getEntitySchemaType(entityType),
                  };
                  setJsonText(JSON.stringify(preview, null, 2));
                }
                setMode("json");
              }}
            >
              Raw JSON
            </ModeToggle>
            <CloseButton onClick={onClose}>&times;</CloseButton>
          </HeaderActions>
        </ModalHeader>

        <ModalBody>
          {mode === "form" && config ? (
            <>
              {showFilePicker && (
                <FilePicker
                  crateFilePath={crateFilePath}
                  onFileSelect={handleFileSelect}
                  selectedPath={selectedFilePath}
                />
              )}
              <EditFormManager
                config={config}
                formData={formData}
                onFieldChange={handleFieldChange}
              />
            </>
          ) : (
            <JsonTextArea
              value={jsonText}
              onChange={(e) => setJsonText(e.target.value)}
            />
          )}

          {errors.length > 0 && (
            <ErrorContainer>
              {errors.map((err, i) => (
                <ErrorMessage key={i}>{err}</ErrorMessage>
              ))}
            </ErrorContainer>
          )}
        </ModalBody>

        <ButtonRow>
          <Button $variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button
            onClick={mode === "form" ? handleFormSave : handleJsonSave}
          >
            Save Changes
          </Button>
        </ButtonRow>
      </ModalContainer>
    </Overlay>
  );
};

const Overlay = styled.div`
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-color: rgba(0, 0, 0, 0.6);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1000;
`;

const ModalContainer = styled.div`
  background-color: ${({ theme }) => theme.colors.surface};
  padding: ${({ theme }) => theme.spacing.lg};
  border-radius: ${({ theme }) => theme.borderRadius};
  max-width: 900px;
  width: 90%;
  max-height: 90vh;
  display: flex;
  flex-direction: column;
  box-shadow: 0 4px 10px rgba(0, 0, 0, 0.2);
`;

const ModalHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: ${({ theme }) => theme.spacing.lg};
  padding-bottom: ${({ theme }) => theme.spacing.md};
  border-bottom: 2px solid ${({ theme }) => theme.colors.primary};
  flex-shrink: 0;
`;

const ModalTitle = styled.h2`
  color: ${({ theme }) => theme.colors.primary};
  margin: 0;
`;

const HeaderActions = styled.div`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.sm};
`;

const ModeToggle = styled.button<{ $active: boolean }>`
  padding: 6px 14px;
  font-size: 0.8rem;
  font-weight: 600;
  border-radius: 4px;
  border: 1px solid ${({ theme }) => theme.colors.primary};
  background-color: ${({ theme, $active }) =>
    $active ? theme.colors.primary : "transparent"};
  color: ${({ theme, $active }) =>
    $active ? "white" : theme.colors.primary};
  cursor: pointer;
  transition: all 0.2s;

  &:hover {
    background-color: ${({ theme, $active }) =>
      $active ? theme.colors.primaryLight : theme.colors.backgroundHover};
  }
`;

const CloseButton = styled.button`
  background: none;
  border: none;
  font-size: 1.5em;
  cursor: pointer;
  color: ${({ theme }) => theme.colors.text};
  padding: 0;
  margin-left: ${({ theme }) => theme.spacing.sm};

  &:hover {
    color: ${({ theme }) => theme.colors.primary};
  }
`;

const ModalBody = styled.div`
  overflow-y: auto;
  flex: 1;
  min-height: 0;
`;

const JsonTextArea = styled.textarea`
  width: 100%;
  min-height: 400px;
  font-family: monospace;
  font-size: 14px;
  padding: ${({ theme }) => theme.spacing.md};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.borderRadius};
  resize: vertical;
  line-height: 1.5;
  box-sizing: border-box;
`;

const ButtonRow = styled.div`
  display: flex;
  gap: ${({ theme }) => theme.spacing.md};
  justify-content: flex-end;
  margin-top: ${({ theme }) => theme.spacing.lg};
  padding-top: ${({ theme }) => theme.spacing.md};
  border-top: 1px solid ${({ theme }) => theme.colors.border};
  flex-shrink: 0;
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

export default EntityEditModal;
