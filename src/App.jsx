import { Navigate, Route, Routes } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import { AppProvider } from './context/AppContext';
import Layout from './components/Layout';
import HomePage from './pages/HomePage';
import LoanApplicationPage from './pages/LoanApplicationPage';
import Customer360Page from './pages/Customer360Page';
import DashboardPage from './pages/DashboardPage';
import ArchitecturePage from './pages/ArchitecturePage';
import PrivacyPage from './pages/PrivacyPage';

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <AppProvider>
        <Layout>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/pengajuan" element={<LoanApplicationPage />} />
            <Route path="/customer-360" element={<Customer360Page />} />
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/arsitektur" element={<ArchitecturePage />} />
            <Route path="/privasi" element={<PrivacyPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Layout>
      </AppProvider>
    </MotionConfig>
  );
}
