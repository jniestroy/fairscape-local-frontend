import React from "react";
import styled from "styled-components";
import { RAIData } from "../../utils/metadataProcessing";

const SectionContainer = styled.div`
  background-color: ${({ theme }) => theme.colors.background || "#ffffff"};
  padding: ${({ theme }) => theme.spacing.lg};
  border-radius: ${({ theme }) => theme.borderRadius};
  margin-bottom: ${({ theme }) => theme.spacing.lg};
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.06);
  border: 1px solid #e0e0e0;
`;

const SectionHeader = styled.div`
  margin: 0 0 15px 0;
  padding-bottom: 8px;
  border-bottom: 1px solid ${({ theme }) => theme.colors.border};
`;

const SectionTitle = styled.h2`
  font-size: 20px;
  color: ${({ theme }) => theme.colors.primary};
  margin-top: 0;
  margin-bottom: 0;
`;

const RAIContent = styled.div`
  padding: ${({ theme }) => theme.spacing.md};
`;

const RAIItem = styled.div`
  margin-bottom: ${({ theme }) => theme.spacing.lg};
  &:last-child {
    margin-bottom: 0;
  }
`;

const RAILabel = styled.div`
  font-weight: 600;
  color: ${({ theme }) => theme.colors.primary};
  margin-bottom: ${({ theme }) => theme.spacing.sm};
`;

const RAIValue = styled.div`
  color: ${({ theme }) => theme.colors.text};
  line-height: 1.6;
`;

interface RAISectionProps {
  raiData: RAIData;
}

const RAISection: React.FC<RAISectionProps> = ({ raiData }) => {
  const fieldsToRender = Object.entries(raiData)
    .filter(
      ([, value]) => value !== undefined && value !== null && value !== ""
    )
    .map(([key, value]) => {
      let label = key.replace(/([A-Z])/g, " $1").trim();
      if (key === "dataUseCases") label = "Use Cases";
      if (key === "dataLimitations") label = "Limitations";
      if (key === "dataBiases") label = "Biases";
      if (key === "dataMaintenancePlan") label = "Maintenance Plan";
      return { key, label, value };
    });

  if (fieldsToRender.length === 0) return null;

  return (
    <SectionContainer>
      <SectionHeader>
        <SectionTitle>Responsible AI</SectionTitle>
      </SectionHeader>
      <RAIContent>
        {fieldsToRender.map(({ key, label, value }) => (
          <RAIItem key={key}>
            <RAILabel>{label}:</RAILabel>
            <RAIValue>{String(value)}</RAIValue>
          </RAIItem>
        ))}
      </RAIContent>
    </SectionContainer>
  );
};

export default RAISection;
