import React from "react";
import styled from "styled-components";
import { MetadataLevel } from "../../types";

interface MetadataLevelSelectorProps {
  level: MetadataLevel;
  onChange: (level: MetadataLevel) => void;
}

const LEVELS: { key: MetadataLevel; label: string; description: string }[] = [
  {
    key: "minimal",
    label: "Required",
    description: "Only required fields",
  },
  {
    key: "ai-ready",
    label: "AI-Ready",
    description: "Fields needed for AI readiness",
  },
  {
    key: "all",
    label: "AI-Ready + Croissant",
    description: "All fields including Croissant ML",
  },
];

const MetadataLevelSelector: React.FC<MetadataLevelSelectorProps> = ({
  level,
  onChange,
}) => {
  return (
    <Container>
      <Label>Metadata Level</Label>
      <ButtonGroup>
        {LEVELS.map((l) => (
          <LevelButton
            key={l.key}
            type="button"
            $active={level === l.key}
            onClick={() => onChange(l.key)}
            title={l.description}
          >
            {l.label}
          </LevelButton>
        ))}
      </ButtonGroup>
      <Description>
        {LEVELS.find((l) => l.key === level)?.description}
      </Description>
    </Container>
  );
};

const Container = styled.div`
  background: ${({ theme }) => theme.colors.surface};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.borderRadius};
  padding: ${({ theme }) => theme.spacing.md};
`;

const Label = styled.div`
  font-size: 0.85rem;
  font-weight: 600;
  color: ${({ theme }) => theme.colors.text};
  margin-bottom: ${({ theme }) => theme.spacing.sm};
`;

const ButtonGroup = styled.div`
  display: flex;
  gap: 6px;
`;

const LevelButton = styled.button<{ $active: boolean }>`
  flex: 1;
  padding: 8px 10px;
  font-size: 0.8rem;
  font-weight: 600;
  color: ${({ $active, theme }) => ($active ? "white" : theme.colors.text)};
  background-color: ${({ $active, theme }) =>
    $active ? theme.colors.primary : theme.colors.surface};
  border: 1px solid
    ${({ $active, theme }) =>
      $active ? theme.colors.primary : theme.colors.border};
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.2s;

  &:hover {
    background-color: ${({ $active, theme }) =>
      $active ? theme.colors.primaryLight : theme.colors.backgroundHover};
    border-color: ${({ $active, theme }) =>
      $active ? theme.colors.primaryLight : theme.colors.textSecondary};
  }
`;

const Description = styled.div`
  margin-top: 8px;
  font-size: 0.75rem;
  color: ${({ theme }) => theme.colors.textSecondary};
`;

export default MetadataLevelSelector;
