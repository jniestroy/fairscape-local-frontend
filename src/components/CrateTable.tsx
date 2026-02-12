import React from "react";
import styled from "styled-components";
import { useNavigate } from "react-router-dom";
import { CrateSummary } from "../types";

const TableContainer = styled.div`
  overflow-x: auto;
`;

const Table = styled.table`
  width: 100%;
  border-collapse: collapse;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.12);
  background-color: ${({ theme }) => theme.colors.surface};
`;

const TableHeader = styled.th`
  text-align: left;
  padding: ${({ theme }) => theme.spacing.md};
  background-color: ${({ theme }) => theme.colors.primary};
  color: white;
  font-weight: 600;
`;

const TableCell = styled.td`
  text-align: left;
  padding: ${({ theme }) => theme.spacing.md};
  border-bottom: 1px solid ${({ theme }) => theme.colors.border};
  word-wrap: break-word;
`;

const DescriptionCell = styled(TableCell)`
  max-width: 400px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
`;

const TableRow = styled.tr`
  cursor: pointer;
  &:nth-child(even) {
    background-color: ${({ theme }) => theme.colors.backgroundAlt};
  }
  &:hover {
    background-color: ${({ theme }) => theme.colors.backgroundHover};
  }
`;

const CountBadge = styled.span`
  display: inline-block;
  background-color: ${({ theme }) => theme.colors.primary};
  color: white;
  padding: 2px 8px;
  border-radius: 3px;
  font-size: 12px;
  margin-right: 4px;
`;

const EmptyMessage = styled.div`
  text-align: center;
  padding: ${({ theme }) => theme.spacing.xl};
  color: ${({ theme }) => theme.colors.textSecondary};
`;

interface CrateTableProps {
  crates: CrateSummary[];
}

const CrateTable: React.FC<CrateTableProps> = ({ crates }) => {
  const navigate = useNavigate();

  if (crates.length === 0) {
    return (
      <EmptyMessage>
        No RO-Crate metadata files found in the selected directory.
      </EmptyMessage>
    );
  }

  return (
    <TableContainer>
      <Table>
        <thead>
          <tr>
            <TableHeader>Name</TableHeader>
            <TableHeader>Description</TableHeader>
            <TableHeader>Datasets</TableHeader>
            <TableHeader>Software</TableHeader>
            <TableHeader>Computations</TableHeader>
            <TableHeader>Other</TableHeader>
            <TableHeader>Total</TableHeader>
          </tr>
        </thead>
        <tbody>
          {crates.map((crate) => (
            <TableRow
              key={crate.index}
              onClick={() => navigate(`/view/${crate.index}`)}
            >
              <TableCell>{crate.name}</TableCell>
              <DescriptionCell title={crate.description}>
                {crate.description || "-"}
              </DescriptionCell>
              <TableCell>
                {crate.datasets > 0 && (
                  <CountBadge>{crate.datasets}</CountBadge>
                )}
              </TableCell>
              <TableCell>
                {crate.software > 0 && (
                  <CountBadge>{crate.software}</CountBadge>
                )}
              </TableCell>
              <TableCell>
                {crate.computations > 0 && (
                  <CountBadge>{crate.computations}</CountBadge>
                )}
              </TableCell>
              <TableCell>
                {crate.other > 0 && <CountBadge>{crate.other}</CountBadge>}
              </TableCell>
              <TableCell>
                <CountBadge>{crate.totalEntities}</CountBadge>
              </TableCell>
            </TableRow>
          ))}
        </tbody>
      </Table>
    </TableContainer>
  );
};

export default CrateTable;
