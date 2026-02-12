import React from "react";
import styled from "styled-components";
import { EntityItem } from "../../types";

const TableContainer = styled.div`
  margin-bottom: ${({ theme }) => theme.spacing.lg};
  overflow-x: auto;
`;

const Table = styled.table`
  width: 100%;
  border-collapse: collapse;
  margin-bottom: ${({ theme }) => theme.spacing.md};
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.12);
  table-layout: fixed;
`;

const TableHeader = styled.th`
  text-align: left;
  padding: ${({ theme }) => theme.spacing.md};
  background-color: ${({ theme }) => theme.colors.background};
  font-weight: bold;
  color: ${({ theme }) => theme.colors.primary};
  border-bottom: 2px solid ${({ theme }) => theme.colors.border};
`;

const TableCell = styled.td<{ $isDescription?: boolean }>`
  text-align: left;
  padding: ${({ theme }) => theme.spacing.md};
  border-bottom: 1px solid ${({ theme }) => theme.colors.border};
  word-wrap: break-word;
  ${({ $isDescription }) =>
    $isDescription &&
    `
    max-width: 400px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  `}
`;

const TableRow = styled.tr`
  &:nth-child(even) {
    background-color: ${({ theme }) => theme.colors.backgroundAlt};
  }
  &:hover {
    background-color: ${({ theme }) => theme.colors.backgroundHover};
  }
`;

const EmptyMessage = styled.p`
  color: ${({ theme }) => theme.colors.textSecondary};
  text-align: center;
  padding: ${({ theme }) => theme.spacing.lg};
`;

const StyledLink = styled.a`
  color: ${({ theme }) => theme.colors.primary};
  text-decoration: none;
  &:hover {
    text-decoration: underline;
  }
`;

const EditButton = styled.button`
  padding: 4px 12px;
  font-size: 0.8rem;
  font-weight: 600;
  color: ${({ theme }) => theme.colors.primary};
  background-color: transparent;
  border: 1px solid ${({ theme }) => theme.colors.primary};
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.2s;

  &:hover {
    background-color: ${({ theme }) => theme.colors.primary};
    color: white;
  }
`;

interface EntityTableProps {
  items: EntityItem[];
  headers: string[];
  emptyMessage?: string;
  onEntityClick?: (item: EntityItem) => void;
  onEditEntity?: (entityId: string) => void;
}

const EntityTable: React.FC<EntityTableProps> = ({
  items,
  headers,
  emptyMessage = "No items found.",
  onEntityClick,
  onEditEntity,
}) => {
  if (items.length === 0) {
    return <EmptyMessage>{emptyMessage}</EmptyMessage>;
  }

  const renderContentStatus = (item: EntityItem) => {
    const rawUrl = Array.isArray(item.contentUrl)
      ? item.contentUrl[0]
      : item.contentUrl;

    if (item.contentStatus === "External" && rawUrl) {
      return (
        <StyledLink href={rawUrl} target="_blank" rel="noopener noreferrer">
          Content
        </StyledLink>
      );
    }

    return item.contentStatus;
  };

  return (
    <TableContainer>
      <Table>
        <thead>
          <tr>
            {headers.map((header, index) => (
              <TableHeader key={index}>{header}</TableHeader>
            ))}
            {onEditEntity && <TableHeader style={{ width: "80px" }}>Actions</TableHeader>}
          </tr>
        </thead>
        <tbody>
          {items.map((item, index) => (
            <TableRow key={index}>
              <TableCell>
                {onEntityClick ? (
                  <StyledLink
                    href="#"
                    onClick={(e) => {
                      e.preventDefault();
                      onEntityClick(item);
                    }}
                  >
                    {item.name}
                  </StyledLink>
                ) : (
                  item.name
                )}
              </TableCell>
              <TableCell $isDescription title={item.description}>
                {item.description}
              </TableCell>
              <TableCell>{renderContentStatus(item)}</TableCell>
              <TableCell>{item.date || item.type}</TableCell>
              {onEditEntity && item.id && (
                <TableCell>
                  <EditButton onClick={() => onEditEntity(item.id!)}>
                    Edit
                  </EditButton>
                </TableCell>
              )}
            </TableRow>
          ))}
        </tbody>
      </Table>
    </TableContainer>
  );
};

export default EntityTable;
