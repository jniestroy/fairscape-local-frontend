import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { ThemeProvider } from "styled-components";
import { theme } from "./styles/theme";
import { GlobalStyle } from "./styles/GlobalStyles";
import { RoCrateProvider } from "./context/RoCrateContext";
import DashboardPage from "./pages/DashboardPage";
import MetadataViewPage from "./pages/MetadataViewPage";
import CreateEntityPage from "./pages/CreateEntityPage";
import CreateCratePage from "./pages/CreateCratePage";

const App: React.FC = () => {
  return (
    <ThemeProvider theme={theme}>
      <GlobalStyle />
      <RoCrateProvider>
        <BrowserRouter>
          <main>
            <Routes>
              <Route path="/" element={<DashboardPage />} />
              <Route path="/view/:index" element={<MetadataViewPage />} />
              <Route path="/create" element={<CreateEntityPage />} />
              <Route path="/create-crate" element={<CreateCratePage />} />
            </Routes>
          </main>
        </BrowserRouter>
      </RoCrateProvider>
    </ThemeProvider>
  );
};

export default App;
