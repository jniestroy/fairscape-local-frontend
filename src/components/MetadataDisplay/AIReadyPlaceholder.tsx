import React from "react";
import styled from "styled-components";

const PlaceholderContainer = styled.div`
  background-color: ${({ theme }) => theme.colors.background};
  border: 2px dashed ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.borderRadius};
  padding: ${({ theme }) => theme.spacing.xl};
  text-align: center;
  margin-bottom: ${({ theme }) => theme.spacing.lg};
`;

const PlaceholderTitle = styled.h3`
  color: ${({ theme }) => theme.colors.textSecondary};
  margin-bottom: ${({ theme }) => theme.spacing.md};
`;

const PlaceholderText = styled.p`
  color: ${({ theme }) => theme.colors.textSecondary};
  font-size: 0.95rem;
  max-width: 500px;
  margin: 0 auto;
`;

const AIReadyPlaceholder: React.FC = () => {
  return (
    <PlaceholderContainer>
      <PlaceholderTitle>AI-Ready Score</PlaceholderTitle>
      <PlaceholderText>
        AI-Ready scoring will be available in a future release. This feature
        evaluates your RO-Crate's compliance with AI-readiness standards.
      </PlaceholderText>
    </PlaceholderContainer>
  );
};

export default AIReadyPlaceholder;
