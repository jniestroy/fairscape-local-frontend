import React from "react";
import styled from "styled-components";
import { FormField } from "../../utils/formUtils";

interface FormFieldRendererProps {
  field: FormField;
  value: unknown;
  onChange: (value: unknown) => void;
}

const FormFieldRenderer: React.FC<FormFieldRendererProps> = ({
  field,
  value,
  onChange,
}) => {
  const strValue = (value as string) ?? "";

  switch (field.type) {
    case "textarea":
      return (
        <TextArea
          value={strValue}
          onChange={(e) => onChange(e.target.value)}
          placeholder={field.placeholder}
          rows={field.rows || 4}
        />
      );

    case "select":
      return (
        <Select value={strValue} onChange={(e) => onChange(e.target.value)}>
          <option value="">Select {field.label}</option>
          {field.options?.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </Select>
      );

    case "date":
      return (
        <TextInput
          type="date"
          value={strValue}
          onChange={(e) => onChange(e.target.value)}
        />
      );

    case "email":
      return (
        <TextInput
          type="email"
          value={strValue}
          onChange={(e) => onChange(e.target.value)}
          placeholder={field.placeholder}
        />
      );

    case "keywords":
    case "identifier_list":
      return (
        <TextArea
          value={strValue}
          onChange={(e) => onChange(e.target.value)}
          placeholder={field.placeholder || "Comma-separated values"}
          rows={3}
        />
      );

    case "text":
    default:
      return (
        <TextInput
          type="text"
          value={strValue}
          onChange={(e) => onChange(e.target.value)}
          placeholder={field.placeholder}
          readOnly={field.readonly}
        />
      );
  }
};

const TextInput = styled.input`
  width: 100%;
  padding: ${({ theme }) => theme.spacing.sm} 12px;
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.borderRadius};
  font-size: 0.875rem;
  font-family: inherit;
  transition: border-color 0.2s;
  box-sizing: border-box;

  &:focus {
    outline: none;
    border-color: ${({ theme }) => theme.colors.primary};
    box-shadow: 0 0 0 2px ${({ theme }) => theme.colors.primary}20;
  }

  &:read-only {
    background-color: ${({ theme }) => theme.colors.backgroundAlt};
    cursor: not-allowed;
    color: ${({ theme }) => theme.colors.textSecondary};
  }
`;

const TextArea = styled.textarea`
  width: 100%;
  padding: ${({ theme }) => theme.spacing.sm} 12px;
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.borderRadius};
  font-size: 0.875rem;
  font-family: inherit;
  resize: vertical;
  transition: border-color 0.2s;
  box-sizing: border-box;

  &:focus {
    outline: none;
    border-color: ${({ theme }) => theme.colors.primary};
    box-shadow: 0 0 0 2px ${({ theme }) => theme.colors.primary}20;
  }
`;

const Select = styled.select`
  width: 100%;
  padding: ${({ theme }) => theme.spacing.sm} 12px;
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.borderRadius};
  font-size: 0.875rem;
  font-family: inherit;
  background-color: white;
  cursor: pointer;
  transition: border-color 0.2s;

  &:focus {
    outline: none;
    border-color: ${({ theme }) => theme.colors.primary};
  }
`;

export default FormFieldRenderer;
