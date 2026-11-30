import { Routes, Route, Navigate } from 'react-router-dom';
import AppLayout from './components/layout/AppLayout.jsx';
import Dashboard from './pages/Dashboard.jsx';
import FoodDataset from './pages/FoodDataset.jsx';
import RecipientProfiles from './pages/RecipientProfiles.jsx';
import MealCandidates from './pages/MealCandidates.jsx';
import Optimization from './pages/Optimization.jsx';
import OptimizationResults from './pages/OptimizationResults.jsx';
import Experiments from './pages/Experiments.jsx';
import History from './pages/History.jsx';
import Settings from './pages/Settings.jsx';

export default function App() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route index element={<Dashboard />} />
        <Route path="dataset" element={<FoodDataset />} />
        <Route path="profil" element={<RecipientProfiles />} />
        <Route path="kandidat" element={<MealCandidates />} />
        <Route path="optimasi" element={<Optimization />} />
        <Route path="hasil" element={<OptimizationResults />} />
        <Route path="eksperimen" element={<Experiments />} />
        <Route path="riwayat" element={<History />} />
        <Route path="pengaturan" element={<Settings />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}
