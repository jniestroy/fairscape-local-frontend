import React, { useMemo } from "react";
import styled from "styled-components";
import { useRoCrates } from "../context/RoCrateContext";
import DirectoryPicker from "../components/DirectoryPicker";
import CrateTable from "../components/CrateTable";
import LoadingSpinner from "../components/common/LoadingSpinner";
import { getCrateSummary } from "../utils/parseRoCrate";

const PageContainer = styled.div`
  padding: ${({ theme }) => theme.spacing.lg} 0;
`;

const PageTitle = styled.h1`
  color: ${({ theme }) => theme.colors.primary};
  margin-bottom: ${({ theme }) => theme.spacing.lg};
`;

const ResultsSummary = styled.div`
  margin-bottom: ${({ theme }) => theme.spacing.md};
  color: ${({ theme }) => theme.colors.textSecondary};
  font-size: 0.95rem;
`;

const DashboardPage: React.FC = () => {
  const { crates, isLoading } = useRoCrates();

  const summaries = useMemo(
    () => crates.map((crate, index) => getCrateSummary(crate.metadata, index)),
    [crates]
  );

  return (
    <PageContainer>
      <PageTitle>FAIRSCAPE Local</PageTitle>
      <DirectoryPicker />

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
