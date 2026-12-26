import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { DemoProvider } from "./context/DemoContext";
import { AppLayout } from "./layouts/AppLayout";
import { OverviewPage } from "./pages/OverviewPage";
import { LearnPage } from "./modules/learn/LearnPage";
import { AssessPage } from "./modules/assess/AssessPage";
import { DiscoverPage } from "./modules/discover/DiscoverPage";
import { PolicyPulsePage } from "./modules/policypulse/PolicyPulsePage";
import { PoliciesPage } from "./pages/PoliciesPage";
import { PolicyDetailPage } from "./pages/PolicyDetailPage";
import { ProfilePage } from "./pages/ProfilePage";

export function App() {
  return (
    <BrowserRouter>
      <DemoProvider>
        <AppLayout>
          <Routes>
            <Route path="/" element={<OverviewPage />} />
            <Route path="/learn" element={<LearnPage />} />
            <Route path="/assess" element={<AssessPage />} />
            <Route path="/discover" element={<DiscoverPage />} />
            <Route path="/policypulse" element={<PolicyPulsePage />} />
            <Route path="/policies" element={<PoliciesPage />} />
            <Route path="/policies/:id" element={<PolicyDetailPage />} />
            <Route path="/profile" element={<ProfilePage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </AppLayout>
      </DemoProvider>
    </BrowserRouter>
  );
}

export default App;
