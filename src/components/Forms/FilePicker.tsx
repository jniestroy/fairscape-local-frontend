import React, { useRef, useCallback } from "react";
import styled from "styled-components";
import { getRelativePathInCrate } from "../../utils/roCrateOperations";
import { extractFileMetadata } from "../../utils/formUtils";

interface FilePickerProps {
  crateFilePath: string;
  onFileSelect: (
    relativePath: string,
    fileMetadata: {
      name: string;
      dataFormat: string;
      contentSize: string;
      filename: string;
    }
  ) => void;
  selectedPath?: string;
}

const FilePicker: React.FC<FilePickerProps> = ({
  crateFilePath,
  onFileSelect,
  selectedPath,
}) => {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleBrowse = useCallback(() => {
    inputRef.current?.click();
  }, []);

  const handleFileChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const files = e.target.files;
      if (!files || files.length === 0) return;

      const file = files[0];
      const filePath =
        (file as File & { webkitRelativePath?: string }).webkitRelativePath ||
        file.name;

      const relativePath = getRelativePathInCrate(crateFilePath, filePath);

      if (relativePath === null) {
        alert(
          "Selected file must be in the same folder or a subfolder of the RO-Crate. " +
            "Please select a file within the crate directory."
        );
        // Reset the input
        if (inputRef.current) inputRef.current.value = "";
        return;
      }

      const metadata = extractFileMetadata(file);
      onFileSelect(relativePath, metadata);

      // Reset input so same file can be re-selected
      if (inputRef.current) inputRef.current.value = "";
    },
    [crateFilePath, onFileSelect]
  );

  return (
    <Container>
      <Label>File Selection</Label>
      <Description>
        Select a file from the crate directory. The file must be in the same
        folder or a subfolder of the ro-crate-metadata.json. The content URL
        will be set to the relative path automatically.
      </Description>
      <BrowseRow>
        <BrowseButton type="button" onClick={handleBrowse}>
          Browse Files...
        </BrowseButton>
        {selectedPath && <SelectedPath>{selectedPath}</SelectedPath>}
        {!selectedPath && (
          <NoFile>No file selected (optional)</NoFile>
        )}
      </BrowseRow>
      <HiddenInput
        ref={inputRef}
        type="file"
        onChange={handleFileChange}
      />
    </Container>
  );
};

const Container = styled.div`
  background-color: ${({ theme }) => theme.colors.background};
  border: 1px dashed ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.borderRadius};
  padding: ${({ theme }) => theme.spacing.md};
  margin-bottom: ${({ theme }) => theme.spacing.md};
`;

const Label = styled.label`
  font-weight: 600;
  display: block;
  margin-bottom: ${({ theme }) => theme.spacing.xs};
  color: ${({ theme }) => theme.colors.text};
`;

const Description = styled.p`
  font-size: 0.8rem;
  color: ${({ theme }) => theme.colors.textSecondary};
  margin: 0 0 ${({ theme }) => theme.spacing.sm} 0;
`;

const BrowseRow = styled.div`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.md};
`;

const BrowseButton = styled.button`
  padding: ${({ theme }) => theme.spacing.sm} ${({ theme }) => theme.spacing.md};
  font-weight: 600;
  font-size: 0.875rem;
  color: ${({ theme }) => theme.colors.primary};
  background-color: ${({ theme }) => theme.colors.surface};
  border: 1px solid ${({ theme }) => theme.colors.primary};
  border-radius: ${({ theme }) => theme.borderRadius};
  cursor: pointer;
  transition: background-color 0.2s;

  &:hover {
    background-color: ${({ theme }) => theme.colors.backgroundHover};
  }
`;

const SelectedPath = styled.span`
  font-size: 0.875rem;
  color: ${({ theme }) => theme.colors.success};
  font-weight: 500;
`;

const NoFile = styled.span`
  font-size: 0.85rem;
  color: ${({ theme }) => theme.colors.textSecondary};
  font-style: italic;
`;

const HiddenInput = styled.input`
  display: none;
`;

export default FilePicker;
