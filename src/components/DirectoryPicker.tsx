import React from "react";
import styled from "styled-components";
import { useDirectoryPicker } from "../hooks/useDirectoryPicker";

const PickerContainer = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: ${({ theme }) => theme.spacing.xl};
  border: 2px dashed ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.borderRadius};
  background-color: ${({ theme }) => theme.colors.surface};
  margin-bottom: ${({ theme }) => theme.spacing.lg};
`;

const PickerTitle = styled.h2`
  margin-bottom: ${({ theme }) => theme.spacing.md};
  color: ${({ theme }) => theme.colors.primary};
`;

const PickerDescription = styled.p`
  color: ${({ theme }) => theme.colors.textSecondary};
  margin-bottom: ${({ theme }) => theme.spacing.lg};
  text-align: center;
  max-width: 500px;
`;

const OpenButton = styled.button`
  background-color: ${({ theme }) => theme.colors.primary};
  color: white;
  padding: 12px 24px;
  font-size: 1.1rem;
  font-weight: 600;
  border: none;
  border-radius: ${({ theme }) => theme.borderRadius};
  cursor: pointer;
  transition: background-color 0.2s;

  &:hover {
    background-color: ${({ theme }) => theme.colors.primaryLight};
  }
`;

const DirectoryPicker: React.FC = () => {
  const { openPicker } = useDirectoryPicker();

  return (
    <PickerContainer>
      <PickerTitle>Open a Directory</PickerTitle>
      <PickerDescription>
        Select a folder containing RO-Crate metadata files
        (ro-crate-metadata.json). The app will discover and display all
        RO-Crates found in the directory tree.
      </PickerDescription>
      <OpenButton onClick={openPicker}>Open Directory</OpenButton>
    </PickerContainer>
  );
};

export default DirectoryPicker;
