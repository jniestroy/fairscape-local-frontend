import React from "react";
import styled from "styled-components";
import { FormConfig } from "../../utils/formUtils";
import FormFieldRenderer from "./FormFieldRenderer";

interface EditFormManagerProps {
  config: FormConfig;
  formData: Record<string, unknown>;
  onFieldChange: (fieldName: string, value: unknown) => void;
}

const EditFormManager: React.FC<EditFormManagerProps> = ({
  config,
  formData,
  onFieldChange,
}) => {
  if (!config || !config.sections) {
    return <div>No form configuration available</div>;
  }

  return (
    <FormContainer>
      {config.sections.map((section) => (
        <Section key={section.id}>
          <SectionTitle>{section.title}</SectionTitle>
          {section.description && (
            <SectionDescription>{section.description}</SectionDescription>
          )}
          <FieldsGrid>
            {section.fields?.map((field) => (
              <FieldContainer key={field.name}>
                <FieldLabel>
                  {field.label}
                  {field.required && <Required>*</Required>}
                </FieldLabel>
                {field.description && (
                  <FieldDescription>{field.description}</FieldDescription>
                )}
                <FormFieldRenderer
                  field={field}
                  value={formData[field.name]}
                  onChange={(value) => onFieldChange(field.name, value)}
                />
              </FieldContainer>
            ))}
          </FieldsGrid>
        </Section>
      ))}
    </FormContainer>
  );
};

const FormContainer = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.lg};
`;

const Section = styled.div`
  background-color: ${({ theme }) => theme.colors.surface};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.borderRadius};
  padding: ${({ theme }) => theme.spacing.lg};
`;

const SectionTitle = styled.h3`
  font-size: 1.1rem;
  font-weight: 600;
  color: ${({ theme }) => theme.colors.primary};
  margin: 0 0 ${({ theme }) => theme.spacing.md} 0;
  padding-bottom: ${({ theme }) => theme.spacing.sm};
  border-bottom: 2px solid ${({ theme }) => theme.colors.primary};
`;

const SectionDescription = styled.p`
  font-size: 0.85rem;
  color: ${({ theme }) => theme.colors.textSecondary};
  margin: 0 0 ${({ theme }) => theme.spacing.md} 0;
`;

const FieldsGrid = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.md};
`;

const FieldContainer = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.xs};
`;

const FieldLabel = styled.label`
  font-size: 0.875rem;
  font-weight: 600;
  color: ${({ theme }) => theme.colors.text};
`;

const Required = styled.span`
  color: ${({ theme }) => theme.colors.error};
  margin-left: 4px;
`;

const FieldDescription = styled.p`
  font-size: 0.75rem;
  color: ${({ theme }) => theme.colors.textSecondary};
  margin: 0;
`;

export default EditFormManager;
