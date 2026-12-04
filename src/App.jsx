import { Route, Routes } from 'react-router-dom';
import { ErrorBoundary } from './components/layout/ErrorBoundary';
import { AppShell } from './components/layout/AppShell';
import { LearningProvider } from './context/LearningContext';
import { DashboardPage } from './pages/DashboardPage';
import { LearningPage } from './pages/LearningPage';
import { MyLearningPage } from './pages/MyLearningPage';
import { NotFoundPage } from './pages/NotFoundPage';
import { QuickRevisionPage } from './pages/QuickRevisionPage';
import { TopicDetailPage } from './pages/TopicDetailPage';

export default function App() {
  return (
    <ErrorBoundary>
      <LearningProvider>
        <AppShell>
          <Routes>
            <Route path="/" element={<DashboardPage />} />
            <Route path="/learn" element={<LearningPage />} />
            <Route path="/topic/:topicId" element={<TopicDetailPage />} />
            <Route path="/revision" element={<QuickRevisionPage />} />
            <Route path="/my-learning" element={<MyLearningPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </AppShell>
      </LearningProvider>
    </ErrorBoundary>
  );
}
