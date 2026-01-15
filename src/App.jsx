import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import MainLayout from './layouts/MainLayout';
import Home from './pages/Home';
import Docs from './pages/Docs';
import FeaturesPage from './pages/Features';
import InstallationPage from './pages/Installation';
import AboutPage from './pages/About';
import ReleaseNotes from './pages/ReleaseNotes';

import Walkthrough from './pages/Walkthrough';
import { ThemeProvider } from './context/ThemeContext';
import { LanguageProvider } from './context/LanguageContext';

function App() {
  return (
    <ThemeProvider>
      <LanguageProvider>
        <Router>
          <Routes>
            <Route path="/" element={<MainLayout />}>
              <Route index element={<Home />} />
              <Route path="docs" element={<Docs />} />
              <Route path="walkthrough" element={<Walkthrough />} />
              <Route path="features" element={<FeaturesPage />} />
              <Route path="installation" element={<InstallationPage />} />
              <Route path="about" element={<AboutPage />} />
              <Route path="release-notes" element={<ReleaseNotes />} />

              <Route path="dashboard" element={<Navigate to="/" replace />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Route>
          </Routes>
        </Router>
      </LanguageProvider>
    </ThemeProvider>
  );
}

export default App;
