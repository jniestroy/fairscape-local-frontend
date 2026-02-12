import React from "react";
import styled from "styled-components";
import {
  DragDropContext,
  Droppable,
  Draggable,
  DropResult,
} from "@hello-pangea/dnd";

export interface DragFile {
  id: string;
  name: string;
  type: "dataset" | "software";
}

interface DragDropColumnsProps {
  availableFiles: DragFile[];
  inputs: DragFile[];
  outputs: DragFile[];
  software: DragFile[];
  onChange: (state: {
    availableFiles: DragFile[];
    inputs: DragFile[];
    outputs: DragFile[];
    software: DragFile[];
  }) => void;
}

const COLUMNS = [
  { id: "availableFiles", title: "Available Files" },
  { id: "inputs", title: "Input Datasets" },
  { id: "outputs", title: "Output Datasets" },
  { id: "software", title: "Software Used" },
] as const;

type ColumnId = "availableFiles" | "inputs" | "outputs" | "software";

const DragDropColumns: React.FC<DragDropColumnsProps> = ({
  availableFiles,
  inputs,
  outputs,
  software,
  onChange,
}) => {
  const columns: Record<ColumnId, DragFile[]> = {
    availableFiles,
    inputs,
    outputs,
    software,
  };

  const handleDragEnd = (result: DropResult) => {
    if (!result.destination) return;

    const sourceId = result.source.droppableId as ColumnId;
    const destId = result.destination.droppableId as ColumnId;

    if (sourceId === destId) {
      const col = Array.from(columns[sourceId]);
      const [moved] = col.splice(result.source.index, 1);
      col.splice(result.destination.index, 0, moved);
      onChange({ ...columns, [sourceId]: col });
    } else {
      const source = Array.from(columns[sourceId]);
      const dest = Array.from(columns[destId]);
      const [moved] = source.splice(result.source.index, 1);
      dest.splice(result.destination.index, 0, moved);
      onChange({ ...columns, [sourceId]: source, [destId]: dest });
    }
  };

  return (
    <DragDropContext onDragEnd={handleDragEnd}>
      <ColumnsGrid>
        {COLUMNS.map((col) => (
          <Column key={col.id}>
            <ColumnHeader>{col.title}</ColumnHeader>
            <Droppable droppableId={col.id}>
              {(provided, snapshot) => (
                <DropZone
                  ref={provided.innerRef}
                  {...provided.droppableProps}
                  $isDragOver={snapshot.isDraggingOver}
                >
                  {columns[col.id].map((file, index) => (
                    <Draggable
                      key={file.id}
                      draggableId={file.id}
                      index={index}
                    >
                      {(provided, snapshot) => (
                        <FileItem
                          ref={provided.innerRef}
                          {...provided.draggableProps}
                          {...provided.dragHandleProps}
                          $isDragging={snapshot.isDragging}
                          $type={file.type}
                        >
                          <FileName>{file.name}</FileName>
                          <FileType>{file.type}</FileType>
                        </FileItem>
                      )}
                    </Draggable>
                  ))}
                  {provided.placeholder}
                  {columns[col.id].length === 0 && (
                    <EmptyMessage>Drag files here</EmptyMessage>
                  )}
                </DropZone>
              )}
            </Droppable>
          </Column>
        ))}
      </ColumnsGrid>
    </DragDropContext>
  );
};

const ColumnsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: ${({ theme }) => theme.spacing.md};
  margin: ${({ theme }) => theme.spacing.lg} 0;

  @media (max-width: 900px) {
    grid-template-columns: repeat(2, 1fr);
  }
`;

const Column = styled.div``;

const ColumnHeader = styled.div`
  font-weight: 600;
  font-size: 0.85rem;
  color: ${({ theme }) => theme.colors.primary};
  padding: 8px 12px;
  background: ${({ theme }) => theme.colors.backgroundAlt};
  border-radius: 6px 6px 0 0;
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-bottom: none;
`;

const DropZone = styled.div<{ $isDragOver: boolean }>`
  min-height: 150px;
  padding: ${({ theme }) => theme.spacing.sm};
  background: ${({ $isDragOver, theme }) =>
    $isDragOver ? "rgba(0, 95, 115, 0.05)" : theme.colors.surface};
  border: 1px solid
    ${({ $isDragOver, theme }) =>
      $isDragOver ? theme.colors.primary : theme.colors.border};
  border-radius: 0 0 6px 6px;
  transition: background-color 0.2s, border-color 0.2s;
`;

const FileItem = styled.div<{ $isDragging: boolean; $type: string }>`
  padding: 8px 10px;
  margin-bottom: 4px;
  background: ${({ $isDragging }) => ($isDragging ? "#e0f2f1" : "white")};
  border: 1px solid
    ${({ $type, theme }) =>
      $type === "software" ? theme.colors.secondary : theme.colors.primary};
  border-left-width: 3px;
  border-radius: 4px;
  cursor: grab;
  font-size: 0.85rem;

  &:active {
    cursor: grabbing;
  }
`;

const FileName = styled.div`
  font-weight: 500;
  color: ${({ theme }) => theme.colors.text};
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
`;

const FileType = styled.div`
  font-size: 0.7rem;
  color: ${({ theme }) => theme.colors.textSecondary};
  text-transform: uppercase;
  margin-top: 2px;
`;

const EmptyMessage = styled.div`
  color: ${({ theme }) => theme.colors.textSecondary};
  font-size: 0.8rem;
  text-align: center;
  padding: ${({ theme }) => theme.spacing.lg} ${({ theme }) => theme.spacing.sm};
  font-style: italic;
`;

export default DragDropColumns;
