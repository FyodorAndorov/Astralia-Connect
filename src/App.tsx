import React, { Suspense, lazy, useEffect } from 'react';
import { HashRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { GlobalSearchModal } from './components/GlobalSearchModal';
import { ToastContainer } from './components/ToastContainer';
import { VisitorLayout } from './components/VisitorLayout';
import { AppProvider } from './context/AppContext';
import { ArticleDetailPage } from './pages/ArticleDetailPage';
import { ArticlesPage } from './pages/ArticlesPage';
import { EncyclopediaPage } from './pages/EncyclopediaPage';
import { HomePage } from './pages/HomePage';
import { HubPage } from './pages/HubPage';
import { ModDetailPage } from './pages/ModDetailPage';
import { ModsPage } from './pages/ModsPage';
import { ProgramDetailPage } from './pages/ProgramDetailPage';
import { UpdatesPage } from './pages/UpdatesPage';

// Lazy-load Admin CMS console so visitor initial bundle stays ultra-fast
const AdminLayout = lazy(() =>
  import('./components/admin/AdminLayout').then((m) => ({ default: m.AdminLayout }))
);
const AdminDashboardPage = lazy(() =>
  import('./pages/admin/AdminDashboardPage').then((m) => ({ default: m.AdminDashboardPage }))
);
const AdminModsPage = lazy(() =>
  import('./pages/admin/AdminModsPage').then((m) => ({ default: m.AdminModsPage }))
);
const AdminUpdatesPage = lazy(() =>
  import('./pages/admin/AdminUpdatesPage').then((m) => ({ default: m.AdminUpdatesPage }))
);
const AdminAdsPage = lazy(() =>
  import('./pages/admin/AdminAdsPage').then((m) => ({ default: m.AdminAdsPage }))
);
const AdminEncyclopediaPage = lazy(() =>
  import('./pages/admin/AdminEncyclopediaPage').then((m) => ({ default: m.AdminEncyclopediaPage }))
);
const AdminArticlesPage = lazy(() =>
  import('./pages/admin/AdminArticlesPage').then((m) => ({ default: m.AdminArticlesPage }))
);
const AdminHubPage = lazy(() =>
  import('./pages/admin/AdminHubPage').then((m) => ({ default: m.AdminHubPage }))
);
const AdminGitHubSyncPage = lazy(() =>
  import('./pages/admin/AdminGitHubSyncPage').then((m) => ({ default: m.AdminGitHubSyncPage }))
);
const AdminSettingsPage = lazy(() =>
  import('./pages/admin/AdminSettingsPage').then((m) => ({ default: m.AdminSettingsPage }))
);

const ScrollToTop: React.FC = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [pathname]);
  return null;
};

const RouteFallback: React.FC = () => (
  <div className="flex min-h-[60vh] items-center justify-center bg-[#F8FBFF] dark:bg-[#060E1F]">
    <div className="flex items-center gap-2.5 rounded-2xl border border-sky-200 bg-white px-5 py-3 text-sm font-bold text-blue-700 shadow-sm dark:border-sky-800 dark:bg-[#0D1E3B] dark:text-sky-300">
      <Loader2 className="h-4 w-4 animate-spin text-sky-500" />
      กำลังโหลดหน้าจอ...
    </div>
  </div>
);

export const App: React.FC = () => {
  return (
    <AppProvider>
      <HashRouter>
        <ScrollToTop />
        <GlobalSearchModal />
        <ToastContainer />
        <Suspense fallback={<RouteFallback />}>
          <Routes>
            {/* Visitor Public Portal */}
            <Route element={<VisitorLayout />}>
              <Route path="/" element={<HomePage />} />
              <Route path="/mods" element={<ModsPage />} />
              <Route path="/mods/:slug" element={<ModDetailPage />} />
              <Route path="/programs" element={<UpdatesPage />} />
              <Route path="/programs/:slug" element={<ProgramDetailPage />} />
              <Route path="/updates" element={<UpdatesPage />} />
              <Route path="/encyclopedia" element={<EncyclopediaPage />} />
              <Route path="/encyclopedia/:slug" element={<EncyclopediaPage />} />
              <Route path="/articles" element={<ArticlesPage />} />
              <Route path="/articles/:slug" element={<ArticleDetailPage />} />
              <Route path="/hub" element={<HubPage />} />
            </Route>

            {/* Administrator CMS Console */}
            <Route path="/admin" element={<AdminLayout />}>
              <Route index element={<AdminDashboardPage />} />
              <Route path="mods" element={<AdminModsPage />} />
              <Route path="updates" element={<AdminUpdatesPage />} />
              <Route path="ads" element={<AdminAdsPage />} />
              <Route path="encyclopedia" element={<AdminEncyclopediaPage />} />
              <Route path="articles" element={<AdminArticlesPage />} />
              <Route path="hub" element={<AdminHubPage />} />
              <Route path="github" element={<AdminGitHubSyncPage />} />
              <Route path="settings" element={<AdminSettingsPage />} />
            </Route>

            {/* Fallback */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </HashRouter>
    </AppProvider>
  );
};

export default App;
