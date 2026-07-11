import { Router } from './router/Router';
import { LoginPage } from './pages/LoginPage';
import { DashboardPage } from './pages/DashboardPage';
import { ProjectListPage } from './pages/ProjectListPage';
import { ProjectDetailPage } from './pages/ProjectDetailPage';
import { AIChatPage } from './pages/AIChatPage';
import { SettingsPage } from './pages/SettingsPage';

const routes = [
  { path: '/', component: DashboardPage },
  { path: '/login', component: LoginPage },
  { path: '/projects', component: ProjectListPage },
  { path: '/projects/:id', component: ProjectDetailPage },
  { path: '/ai-chat', component: AIChatPage },
  { path: '/settings', component: SettingsPage },
];

function App() {
  return (
    <Router routes={routes} fallback={<div style={{ padding: 'var(--space-6)', textAlign: 'center' }}>ページが見つかりません。</div>} />
  );
}

export default App;
