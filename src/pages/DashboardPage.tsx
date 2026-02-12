import React, { useMemo, useCallback, useRef } from "react";
import { useNavigate } from "react-router-dom";
import styled from "styled-components";
import { useRoCrates } from "../context/RoCrateContext";
import CrateTable from "../components/CrateTable";
import LoadingSpinner from "../components/common/LoadingSpinner";
import { getCrateSummary } from "../utils/parseRoCrate";
import { LoadedCrate, DirectoryFile } from "../types";
import { classifyFile, shouldIncludeFile, getExtension } from "../utils/fileClassifier";
import { detectMimeFromExtension } from "../utils/formUtils";

const PageContainer = styled.div`
  padding: ${({ theme }) => theme.spacing.lg} 0;
`;

const PageTitle = styled.h1`
  color: ${({ theme }) => theme.colors.primary};
  margin-bottom: ${({ theme }) => theme.spacing.sm};
`;

const PageSubtitle = styled.p`
  color: ${({ theme }) => theme.colors.textSecondary};
  margin-bottom: ${({ theme }) => theme.spacing.xl};
  font-size: 1.05rem;
`;

const CardGrid = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: ${({ theme }) => theme.spacing.lg};
  margin-bottom: ${({ theme }) => theme.spacing.xl};

  @media (max-width: 768px) {
    grid-template-columns: 1fr;
  }
`;

const Card = styled.div`
  background: ${({ theme }) => theme.colors.surface};
  border: 2px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.borderRadius};
  padding: ${({ theme }) => theme.spacing.xl};
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  transition: border-color 0.2s, box-shadow 0.2s;

  &:hover {
    border-color: ${({ theme }) => theme.colors.primaryLight};
    box-shadow: 0 4px 12px rgba(0, 95, 115, 0.1);
  }
`;

const CardIcon = styled.div`
  font-size: 2.5rem;
  margin-bottom: ${({ theme }) => theme.spacing.md};
`;

const CardTitle = styled.h2`
  color: ${({ theme }) => theme.colors.primary};
  margin-bottom: ${({ theme }) => theme.spacing.sm};
  font-size: 1.3rem;
`;

const CardDescription = styled.p`
  color: ${({ theme }) => theme.colors.textSecondary};
  margin-bottom: ${({ theme }) => theme.spacing.lg};
  max-width: 350px;
  line-height: 1.5;
`;

const CardButton = styled.button`
  background-color: ${({ theme }) => theme.colors.primary};
  color: white;
  padding: 12px 28px;
  font-size: 1rem;
  font-weight: 600;
  border: none;
  border-radius: ${({ theme }) => theme.borderRadius};
  cursor: pointer;
  transition: background-color 0.2s;

  &:hover {
    background-color: ${({ theme }) => theme.colors.primaryLight};
  }
`;

const SecondaryButton = styled(CardButton)`
  background-color: transparent;
  color: ${({ theme }) => theme.colors.primary};
  border: 2px solid ${({ theme }) => theme.colors.primary};

  &:hover {
    background-color: ${({ theme }) => theme.colors.primary};
    color: white;
  }
`;

const ResultsSummary = styled.div`
  margin-bottom: ${({ theme }) => theme.spacing.md};
  color: ${({ theme }) => theme.colors.textSecondary};
  font-size: 0.95rem;
`;

const DashboardPage: React.FC = () => {
  const { crates, isLoading, setCrates, setIsLoading, setDraftCrate } = useRoCrates();
  const navigate = useNavigate();
  const createInputRef = useRef<HTMLInputElement | null>(null);
  const editInputRef = useRef<HTMLInputElement | null>(null);

  const summaries = useMemo(
    () => crates.map((crate, index) => getCrateSummary(crate.metadata, index)),
    [crates]
  );

  const handleCreateRoCrate = useCallback(() => {
    if (!createInputRef.current) {
      const input = document.createElement("input");
      input.type = "file";
      input.setAttribute("webkitdirectory", "");
      input.setAttribute("directory", "");
      input.multiple = true;
      createInputRef.current = input;

      input.addEventListener("change", () => {
        const files = input.files;
        if (!files || files.length === 0) return;

        const dirFiles: DirectoryFile[] = [];
        // Get directory name from first file's path
        const firstPath = (files[0] as any).webkitRelativePath || "";
        const selectedDirName = firstPath.split("/")[0] || "untitled";

        for (let i = 0; i < files.length; i++) {
          const file = files[i];
          const relativePath = (file as any).webkitRelativePath || file.name;
          // Get path relative to the selected directory root
          const parts = relativePath.split("/");
          const pathInDir = parts.slice(1).join("/");
          const filename = file.name;

          if (!shouldIncludeFile(filename)) continue;

          const ext = getExtension(filename);
          dirFiles.push({
            file,
            relativePath: pathInDir,
            name: filename,
            extension: ext,
            size: file.size,
            mimeType: detectMimeFromExtension(filename),
            classification: classifyFile(filename),
          });
        }

        setDraftCrate({
          rootMetadata: {
            "@id": "",
            "@type": "https://w3id.org/EVI#ROCrate",
          },
          entities: [],
          directoryFiles: dirFiles,
          metadataLevel: "ai-ready",
          selectedDirName,
        });

        navigate("/create-crate");
        input.value = "";
      });
    }

    createInputRef.current.click();
  }, [navigate, setDraftCrate]);

  const handleEditExisting = useCallback(() => {
    if (!editInputRef.current) {
      const input = document.createElement("input");
      input.type = "file";
      input.setAttribute("webkitdirectory", "");
      input.setAttribute("directory", "");
      input.multiple = true;
      editInputRef.current = input;

      input.addEventListener("change", async () => {
        const files = input.files;
        if (!files || files.length === 0) return;

        setIsLoading(true);

        const roCrateFiles: File[] = [];
        for (let i = 0; i < files.length; i++) {
          if (files[i].name === "ro-crate-metadata.json") {
            roCrateFiles.push(files[i]);
          }
        }

        const loaded: LoadedCrate[] = [];
        for (const file of roCrateFiles) {
          try {
            const text = await file.text();
            const metadata = JSON.parse(text);
            const filePath = (file as any).webkitRelativePath || file.name;
            const lastSlash = filePath.lastIndexOf("/");
            const crateDir = lastSlash >= 0 ? filePath.substring(0, lastSlash) : "";
            loaded.push({ fileName: file.name, filePath, metadata, crateDir });
          } catch (err) {
            console.error(`Failed to parse ${(file as any).webkitRelativePath}: ${err}`);
          }
        }

        setCrates(loaded);
        setIsLoading(false);
        input.value = "";
      });
    }

    editInputRef.current.click();
  }, [setCrates, setIsLoading]);

  return (
    <PageContainer>
      <PageTitle>FAIRSCAPE Local</PageTitle>
      <PageSubtitle>
        Create and manage RO-Crate research object metadata
      </PageSubtitle>

      <CardGrid>
        <Card>
          <CardIcon>+</CardIcon>
          <CardTitle>Create RO-Crate</CardTitle>
          <CardDescription>
            Select a directory containing your datasets and software files.
            We'll help you create RO-Crate metadata with auto-generated
            entries for each file.
          </CardDescription>
          <CardButton onClick={handleCreateRoCrate}>
            Select Directory
          </CardButton>
        </Card>

        <Card>
          <CardIcon>&#9998;</CardIcon>
          <CardTitle>Edit Existing RO-Crate</CardTitle>
          <CardDescription>
            Open a directory containing existing RO-Crate metadata files
            (ro-crate-metadata.json) to view and edit them.
          </CardDescription>
          <SecondaryButton onClick={handleEditExisting}>
            Open Directory
          </SecondaryButton>
        </Card>
      </CardGrid>

      {isLoading && <LoadingSpinner />}

      {!isLoading && crates.length > 0 && (
        <>
          <ResultsSummary>
            Found {crates.length} RO-Crate{crates.length !== 1 ? "s" : ""}
          </ResultsSummary>
          <CrateTable crates={summaries} />
        </>
      )}
    </PageContainer>
  );
};

export default DashboardPage;
