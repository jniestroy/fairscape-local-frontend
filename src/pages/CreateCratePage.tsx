import React, { useState, useCallback, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import styled from "styled-components";
import { useRoCrates } from "../context/RoCrateContext";
import { RawGraphEntity, MetadataLevel } from "../types";
import { generateEntityFromFile } from "../utils/autoFillMetadata";
import InitCrateForm from "../components/create/InitCrateForm";
import FileMetadataReview from "../components/create/FileMetadataReview";
import ComputationStep from "../components/create/ComputationStep";
import CrateReviewSave from "../components/create/CrateReviewSave";

type WizardStep = "init" | "files" | "computations" | "review";

const STEPS: { key: WizardStep; label: string }[] = [
  { key: "init", label: "Initialize" },
  { key: "files", label: "File Metadata" },
  { key: "computations", label: "Computations" },
  { key: "review", label: "Review & Save" },
];

const CreateCratePage: React.FC = () => {
  const navigate = useNavigate();
  const { draftCrate, setDraftCrate, updateDraftEntities, addDraftEntity, updateDraftMetadataLevel } =
    useRoCrates();

  const [currentStep, setCurrentStep] = useState<WizardStep>("init");

  useEffect(() => {
    if (!draftCrate) {
      navigate("/");
    }
  }, [draftCrate, navigate]);

  if (!draftCrate) return null;

  const handleInitSubmit = (rootMetadata: RawGraphEntity) => {
    // Auto-generate entities from directory files
    const autoEntities = draftCrate.directoryFiles.map((dirFile) =>
      generateEntityFromFile(dirFile, rootMetadata)
    );

    setDraftCrate({
      ...draftCrate,
      rootMetadata,
      entities: autoEntities,
    });
    setCurrentStep("files");
  };

  const handleMetadataLevelChange = (level: MetadataLevel) => {
    updateDraftMetadataLevel(level);
  };

  const handleEntitiesUpdate = (entities: RawGraphEntity[]) => {
    updateDraftEntities(entities);
  };

  const handleAddComputation = (computation: RawGraphEntity) => {
    addDraftEntity(computation);
  };

  const handleSaved = () => {
    setDraftCrate(null);
    navigate("/");
  };

  const currentStepIndex = STEPS.findIndex((s) => s.key === currentStep);

  return (
    <PageContainer>
      <TopBar>
        <BackLink onClick={() => navigate("/")}>
          &larr; Back to Dashboard
        </BackLink>
        <StepIndicator>
          {STEPS.map((step, i) => (
            <StepDot key={step.key} $active={i === currentStepIndex} $completed={i < currentStepIndex}>
              <StepNumber $active={i === currentStepIndex} $completed={i < currentStepIndex}>
                {i < currentStepIndex ? "\u2713" : i + 1}
              </StepNumber>
              <StepLabel $active={i === currentStepIndex}>{step.label}</StepLabel>
            </StepDot>
          ))}
        </StepIndicator>
      </TopBar>

      <ContentContainer>
        {currentStep === "init" && (
          <InitCrateForm
            dirName={draftCrate.selectedDirName}
            fileCount={draftCrate.directoryFiles.length}
            metadataLevel={draftCrate.metadataLevel}
            onMetadataLevelChange={handleMetadataLevelChange}
            onSubmit={handleInitSubmit}
          />
        )}

        {currentStep === "files" && (
          <FileMetadataReview
            entities={draftCrate.entities}
            directoryFiles={draftCrate.directoryFiles}
            onEntitiesUpdate={handleEntitiesUpdate}
            onContinue={() => setCurrentStep("computations")}
            onBack={() => setCurrentStep("init")}
          />
        )}

        {currentStep === "computations" && (
          <ComputationStep
            entities={draftCrate.entities.filter(
              (e) =>
                !String(e["@type"]).includes("Computation")
            )}
            onAddComputation={handleAddComputation}
            onContinue={() => setCurrentStep("review")}
            onBack={() => setCurrentStep("files")}
          />
        )}

        {currentStep === "review" && (
          <CrateReviewSave
            rootMetadata={draftCrate.rootMetadata}
            entities={draftCrate.entities}
            onBack={() => setCurrentStep("computations")}
            onSaved={handleSaved}
          />
        )}
      </ContentContainer>
    </PageContainer>
  );
};

const PageContainer = styled.div`
  padding: ${({ theme }) => theme.spacing.lg} 0;
`;

const TopBar = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: ${({ theme }) => theme.spacing.xl};

  @media (max-width: 768px) {
    flex-direction: column;
    align-items: flex-start;
    gap: ${({ theme }) => theme.spacing.md};
  }
`;

const BackLink = styled.button`
  background: none;
  border: none;
  color: ${({ theme }) => theme.colors.primary};
  font-size: 0.95rem;
  cursor: pointer;
  padding: 0;

  &:hover {
    text-decoration: underline;
  }
`;

const StepIndicator = styled.div`
  display: flex;
  gap: ${({ theme }) => theme.spacing.lg};
`;

const StepDot = styled.div<{ $active: boolean; $completed: boolean }>`
  display: flex;
  align-items: center;
  gap: 6px;
`;

const StepNumber = styled.span<{ $active: boolean; $completed: boolean }>`
  width: 28px;
  height: 28px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.8rem;
  font-weight: 700;
  color: ${({ $active, $completed }) =>
    $active || $completed ? "white" : "#6c757d"};
  background-color: ${({ $active, $completed, theme }) =>
    $active
      ? theme.colors.primary
      : $completed
      ? theme.colors.success
      : theme.colors.backgroundAlt};
  border: 2px solid
    ${({ $active, $completed, theme }) =>
      $active
        ? theme.colors.primary
        : $completed
        ? theme.colors.success
        : theme.colors.border};
`;

const StepLabel = styled.span<{ $active: boolean }>`
  font-size: 0.85rem;
  font-weight: ${({ $active }) => ($active ? 600 : 400)};
  color: ${({ $active, theme }) =>
    $active ? theme.colors.primary : theme.colors.textSecondary};

  @media (max-width: 600px) {
    display: none;
  }
`;

const ContentContainer = styled.div`
  background: ${({ theme }) => theme.colors.surface};
  border-radius: ${({ theme }) => theme.borderRadius};
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.08);
  padding: ${({ theme }) => theme.spacing.xl};
`;

export default CreateCratePage;
