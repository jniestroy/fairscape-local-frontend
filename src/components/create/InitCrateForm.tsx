import React, { useState, useEffect, useCallback, useMemo } from "react";
import styled from "styled-components";
import { RawGraphEntity, MetadataLevel } from "../../types";
import { FormConfig } from "../../utils/formUtils";
import { generateArkId } from "../../utils/arkIdGenerator";
import { filterFieldsByVisibility } from "../../utils/filterFieldsByVisibility";
import EditFormManager from "../Forms/EditFormManager";
import MetadataLevelSelector from "./MetadataLevelSelector";

import rocrateEditConfig from "../../config/forms/rocrateEditConfig.json";

interface InitCrateFormProps {
  dirName: string;
  fileCount: number;
  metadataLevel: MetadataLevel;
  onMetadataLevelChange: (level: MetadataLevel) => void;
  onSubmit: (rootMetadata: RawGraphEntity) => void;
}

const InitCrateForm: React.FC<InitCrateFormProps> = ({
  dirName,
  fileCount,
  metadataLevel,
  onMetadataLevelChange,
  onSubmit,
}) => {
  const baseConfig = rocrateEditConfig as unknown as FormConfig;

  // Filter config based on metadata level
  const filteredConfig = useMemo(
    () => filterFieldsByVisibility(baseConfig, metadataLevel),
    [baseConfig, metadataLevel]
  );

  // Build initial form data from all config fields
  const [formData, setFormData] = useState<Record<string, unknown>>(() => {
    const data: Record<string, unknown> = {};
    baseConfig.sections.forEach((section) => {
      section.fields?.forEach((field) => {
        if (field.name === "@id") {
          data["@id"] = generateArkId("rocrate", dirName || "unnamed");
        } else if (field.name === "name") {
          data.name = dirName;
        } else if (field.name === "datePublished" && field.defaultValue === "today") {
          data.datePublished = new Date().toISOString().split("T")[0];
        } else if (field.defaultValue) {
          data[field.name] = field.defaultValue;
        } else {
          data[field.name] = "";
        }
      });
    });
    return data;
  });

  const [jsonPreview, setJsonPreview] = useState<Record<string, unknown>>({});

  // Update @id when name changes
  const handleFieldChange = useCallback(
    (fieldName: string, value: unknown) => {
      setFormData((prev) => {
        const updated = { ...prev, [fieldName]: value };
        if (fieldName === "name") {
          updated["@id"] = generateArkId("rocrate", (value as string) || "unnamed");
        }
        return updated;
      });
    },
    []
  );

  // Update JSON preview whenever form data changes
  useEffect(() => {
    const preview: Record<string, unknown> = {
      "@context": {
        "@vocab": "https://schema.org/",
        EVI: "https://w3id.org/EVI#",
      },
      "@type": "https://w3id.org/EVI#ROCrate",
    };
    for (const [key, value] of Object.entries(formData)) {
      if (value === "" || value === undefined || value === null) continue;
      if (key === "keywords" && typeof value === "string") {
        const kw = value.split(",").map((k) => k.trim()).filter(Boolean);
        if (kw.length > 0) preview[key] = kw;
      } else {
        preview[key] = value;
      }
    }
    setJsonPreview(preview);
  }, [formData]);

  // Validate required fields
  const isValid = useMemo(() => {
    return baseConfig.sections.every((section) =>
      (section.fields || []).every((field) => {
        if (!field.required) return true;
        if (field.readonly) return true; // @id is auto-generated
        const val = formData[field.name];
        return val !== undefined && val !== null && String(val).trim() !== "";
      })
    );
  }, [formData, baseConfig]);

  const handleSubmit = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      const rootEntity: RawGraphEntity = {
        "@type": "https://w3id.org/EVI#ROCrate",
      };
      for (const [key, value] of Object.entries(formData)) {
        if (value === "" || value === undefined || value === null) continue;
        if (key === "keywords" && typeof value === "string") {
          rootEntity[key] = value.split(",").map((k) => k.trim()).filter(Boolean);
        } else {
          rootEntity[key] = value;
        }
      }
      onSubmit(rootEntity);
    },
    [formData, onSubmit]
  );

  return (
    <FormLayout onSubmit={handleSubmit}>
      <MainColumn>
        <SectionTitle>Initialize RO-Crate</SectionTitle>
        <DirInfo>
          Directory: <strong>{dirName}</strong> ({fileCount} files detected)
        </DirInfo>

        <EditFormManager
          config={filteredConfig}
          formData={formData}
          onFieldChange={handleFieldChange}
        />

        <SubmitButton type="submit" disabled={!isValid}>
          Continue to File Metadata
        </SubmitButton>
      </MainColumn>

      <Sidebar>
        <MetadataLevelSelector
          level={metadataLevel}
          onChange={onMetadataLevelChange}
        />

        <LlmPlaceholder>
          <LlmButton type="button" disabled title="Coming soon">
            Build with LLM
          </LlmButton>
          <LlmNote>Coming soon</LlmNote>
        </LlmPlaceholder>

        <PreviewPanel>
          <PreviewTitle>JSON-LD Preview</PreviewTitle>
          <PreviewCode>{JSON.stringify(jsonPreview, null, 2)}</PreviewCode>
        </PreviewPanel>
      </Sidebar>
    </FormLayout>
  );
};

const FormLayout = styled.form`
  display: grid;
  grid-template-columns: 1fr 320px;
  gap: ${({ theme }) => theme.spacing.lg};

  @media (max-width: 900px) {
    grid-template-columns: 1fr;
  }
`;

const MainColumn = styled.div``;

const Sidebar = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.md};
`;

const SectionTitle = styled.h2`
  color: ${({ theme }) => theme.colors.primary};
  margin-bottom: ${({ theme }) => theme.spacing.sm};
`;

const DirInfo = styled.div`
  color: ${({ theme }) => theme.colors.textSecondary};
  font-size: 0.9rem;
  margin-bottom: ${({ theme }) => theme.spacing.lg};
`;

const SubmitButton = styled.button`
  margin-top: ${({ theme }) => theme.spacing.md};
  padding: 12px 28px;
  font-size: 1rem;
  font-weight: 600;
  color: white;
  background-color: ${({ theme }) => theme.colors.primary};
  border: none;
  border-radius: ${({ theme }) => theme.borderRadius};
  cursor: pointer;

  &:hover:not(:disabled) {
    background-color: ${({ theme }) => theme.colors.primaryLight};
  }

  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
`;

const LlmPlaceholder = styled.div`
  background: ${({ theme }) => theme.colors.surface};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.borderRadius};
  padding: ${({ theme }) => theme.spacing.md};
  text-align: center;
`;

const LlmButton = styled.button`
  width: 100%;
  padding: 10px;
  font-size: 0.9rem;
  font-weight: 600;
  color: ${({ theme }) => theme.colors.textSecondary};
  background-color: ${({ theme }) => theme.colors.backgroundAlt};
  border: 1px dashed ${({ theme }) => theme.colors.border};
  border-radius: 6px;
  cursor: not-allowed;
  opacity: 0.6;
`;

const LlmNote = styled.div`
  font-size: 0.75rem;
  color: ${({ theme }) => theme.colors.textSecondary};
  margin-top: 6px;
`;

const PreviewPanel = styled.div`
  background: ${({ theme }) => theme.colors.surface};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.borderRadius};
  padding: ${({ theme }) => theme.spacing.md};
`;

const PreviewTitle = styled.div`
  font-size: 0.85rem;
  font-weight: 600;
  color: ${({ theme }) => theme.colors.text};
  margin-bottom: ${({ theme }) => theme.spacing.sm};
`;

const PreviewCode = styled.pre`
  background: ${({ theme }) => theme.colors.backgroundAlt};
  padding: ${({ theme }) => theme.spacing.sm};
  border-radius: 6px;
  font-size: 0.75rem;
  overflow-x: auto;
  max-height: 300px;
  overflow-y: auto;
  margin: 0;
`;

export default InitCrateForm;
