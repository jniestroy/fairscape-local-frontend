import React, { useState, useCallback, useMemo } from "react";
import styled from "styled-components";
import { RawGraphEntity } from "../../types";
import { generateArkId } from "../../utils/arkIdGenerator";
import DragDropColumns, { DragFile } from "./DragDropColumns";

interface ComputationStepProps {
  entities: RawGraphEntity[];
  onAddComputation: (computation: RawGraphEntity) => void;
  onContinue: () => void;
  onBack: () => void;
}

const ComputationStep: React.FC<ComputationStepProps> = ({
  entities,
  onAddComputation,
  onContinue,
  onBack,
}) => {
  const [showForm, setShowForm] = useState(false);
  const [computationCount, setComputationCount] = useState(0);
  const [formData, setFormData] = useState({
    name: "",
    dateCreated: new Date().toISOString().split("T")[0],
    runBy: "",
    keywords: "",
    description: "",
  });

  const allFiles: DragFile[] = useMemo(
    () =>
      entities.map((e) => ({
        id: e["@id"],
        name: String(e.name || "Unnamed"),
        type: String(e["@type"]).includes("Software")
          ? ("software" as const)
          : ("dataset" as const),
      })),
    [entities]
  );

  const [dragState, setDragState] = useState<{
    availableFiles: DragFile[];
    inputs: DragFile[];
    outputs: DragFile[];
    software: DragFile[];
  }>({
    availableFiles: allFiles,
    inputs: [],
    outputs: [],
    software: [],
  });

  const handleChange = useCallback(
    (
      e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
    ) => {
      setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    },
    []
  );

  const resetForm = useCallback(() => {
    setFormData({
      name: "",
      dateCreated: new Date().toISOString().split("T")[0],
      runBy: "",
      keywords: "",
      description: "",
    });
    setDragState({
      availableFiles: allFiles,
      inputs: [],
      outputs: [],
      software: [],
    });
  }, [allFiles]);

  const handleSubmit = useCallback(() => {
    const computation: RawGraphEntity = {
      "@id": generateArkId("computation", formData.name),
      "@type": "https://w3id.org/EVI#Computation",
      name: formData.name,
      description: formData.description,
      keywords: formData.keywords
        .split(",")
        .map((k) => k.trim())
        .filter(Boolean),
      runBy: formData.runBy,
      dateCreated: formData.dateCreated,
      command: "",
      usedSoftware: dragState.software.map((f) => ({ "@id": f.id })),
      usedDataset: dragState.inputs.map((f) => ({ "@id": f.id })),
      generated: dragState.outputs.map((f) => ({ "@id": f.id })),
    };

    onAddComputation(computation);
    setComputationCount((c) => c + 1);
    setShowForm(false);
    resetForm();
  }, [formData, dragState, onAddComputation, resetForm]);

  const isValid =
    formData.name.trim() !== "" &&
    formData.runBy.trim() !== "" &&
    formData.description.trim() !== "";

  if (!showForm) {
    return (
      <Container>
        <SectionTitle>Record Computations</SectionTitle>
        <PromptText>
          {computationCount > 0
            ? `${computationCount} computation(s) recorded. Would you like to register another?`
            : "Would you like to record any computations that were run to create the files?"}
        </PromptText>

        <PromptButtons>
          <YesButton
            onClick={() => {
              setShowForm(true);
              resetForm();
            }}
          >
            Yes
          </YesButton>
          <SkipButton onClick={onContinue}>
            {computationCount > 0 ? "Done" : "Skip"}
          </SkipButton>
        </PromptButtons>

        <BackLink onClick={onBack}>Back to file metadata</BackLink>
      </Container>
    );
  }

  return (
    <Container>
      <SectionTitle>Record Computation</SectionTitle>

      <FormGrid>
        <FormColumn>
          <FieldGroup>
            <FieldLabel>Computation Name *</FieldLabel>
            <Input
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="Name of the computation"
            />
          </FieldGroup>

          <FieldGroup>
            <FieldLabel>Date Created *</FieldLabel>
            <Input
              name="dateCreated"
              type="date"
              value={formData.dateCreated}
              onChange={handleChange}
            />
          </FieldGroup>

          <FieldGroup>
            <FieldLabel>Run By *</FieldLabel>
            <Input
              name="runBy"
              value={formData.runBy}
              onChange={handleChange}
              placeholder="First Last, First Last..."
            />
          </FieldGroup>

          <FieldGroup>
            <FieldLabel>Keywords</FieldLabel>
            <Input
              name="keywords"
              value={formData.keywords}
              onChange={handleChange}
              placeholder="python, machine learning, ..."
            />
          </FieldGroup>
        </FormColumn>

        <FormColumn>
          <FieldGroup>
            <FieldLabel>Description *</FieldLabel>
            <TextArea
              name="description"
              value={formData.description}
              onChange={handleChange}
              placeholder="Describe what this computation does"
              rows={8}
            />
          </FieldGroup>
        </FormColumn>
      </FormGrid>

      <DragDropLabel>
        Drag files between columns to assign inputs, outputs, and software
      </DragDropLabel>

      <DragDropColumns
        availableFiles={dragState.availableFiles}
        inputs={dragState.inputs}
        outputs={dragState.outputs}
        software={dragState.software}
        onChange={setDragState}
      />

      <ButtonRow>
        <CancelButton
          onClick={() => {
            setShowForm(false);
            resetForm();
          }}
        >
          Cancel
        </CancelButton>
        <SubmitButton onClick={handleSubmit} disabled={!isValid}>
          Register Computation
        </SubmitButton>
      </ButtonRow>
    </Container>
  );
};

const Container = styled.div``;

const SectionTitle = styled.h2`
  color: ${({ theme }) => theme.colors.primary};
  margin-bottom: ${({ theme }) => theme.spacing.md};
`;

const PromptText = styled.p`
  color: ${({ theme }) => theme.colors.text};
  font-size: 1.05rem;
  margin-bottom: ${({ theme }) => theme.spacing.lg};
`;

const PromptButtons = styled.div`
  display: flex;
  gap: ${({ theme }) => theme.spacing.md};
  margin-bottom: ${({ theme }) => theme.spacing.lg};
`;

const YesButton = styled.button`
  padding: 10px 28px;
  font-weight: 600;
  color: white;
  background-color: ${({ theme }) => theme.colors.primary};
  border: none;
  border-radius: ${({ theme }) => theme.borderRadius};
  cursor: pointer;

  &:hover {
    background-color: ${({ theme }) => theme.colors.primaryLight};
  }
`;

const SkipButton = styled.button`
  padding: 10px 28px;
  font-weight: 600;
  color: ${({ theme }) => theme.colors.primary};
  background: transparent;
  border: 2px solid ${({ theme }) => theme.colors.primary};
  border-radius: ${({ theme }) => theme.borderRadius};
  cursor: pointer;

  &:hover {
    background-color: ${({ theme }) => theme.colors.primary};
    color: white;
  }
`;

const BackLink = styled.button`
  background: none;
  border: none;
  color: ${({ theme }) => theme.colors.primary};
  cursor: pointer;
  font-size: 0.9rem;
  padding: 0;

  &:hover {
    text-decoration: underline;
  }
`;

const FormGrid = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: ${({ theme }) => theme.spacing.lg};

  @media (max-width: 768px) {
    grid-template-columns: 1fr;
  }
`;

const FormColumn = styled.div``;

const FieldGroup = styled.div`
  margin-bottom: ${({ theme }) => theme.spacing.md};
`;

const FieldLabel = styled.label`
  display: block;
  font-weight: 600;
  font-size: 0.9rem;
  margin-bottom: 4px;
  color: ${({ theme }) => theme.colors.text};
`;

const Input = styled.input`
  width: 100%;
  padding: 10px 12px;
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: 6px;
  font-size: 0.95rem;
  font-family: inherit;
  box-sizing: border-box;

  &:focus {
    outline: none;
    border-color: ${({ theme }) => theme.colors.primary};
    box-shadow: 0 0 0 2px rgba(0, 95, 115, 0.15);
  }
`;

const TextArea = styled.textarea`
  width: 100%;
  padding: 10px 12px;
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: 6px;
  font-size: 0.95rem;
  font-family: inherit;
  resize: vertical;
  box-sizing: border-box;

  &:focus {
    outline: none;
    border-color: ${({ theme }) => theme.colors.primary};
    box-shadow: 0 0 0 2px rgba(0, 95, 115, 0.15);
  }
`;

const DragDropLabel = styled.p`
  color: ${({ theme }) => theme.colors.textSecondary};
  font-size: 0.9rem;
  margin-top: ${({ theme }) => theme.spacing.lg};
  margin-bottom: 0;
`;

const ButtonRow = styled.div`
  display: flex;
  gap: ${({ theme }) => theme.spacing.md};
  justify-content: flex-end;
  margin-top: ${({ theme }) => theme.spacing.md};
`;

const CancelButton = styled.button`
  padding: 10px 24px;
  font-weight: 600;
  color: ${({ theme }) => theme.colors.text};
  background: ${({ theme }) => theme.colors.surface};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.borderRadius};
  cursor: pointer;

  &:hover {
    background-color: ${({ theme }) => theme.colors.backgroundHover};
  }
`;

const SubmitButton = styled.button`
  padding: 10px 24px;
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

export default ComputationStep;
