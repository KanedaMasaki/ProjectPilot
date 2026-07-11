import { useRouter } from '../../router/Router';
import { useStore } from '../../hooks/useStore';
import { store } from '../../store/store';
import {
  LayoutDashboard, FolderKanban, MessageSquareText, Settings, LogOut, Sparkles
} from 'lucide-react';

const navItems = [
  { path: '/', icon: LayoutDashboard, label: 'ダッシュボード' },
  { path: '/projects', icon: FolderKanban, label: 'プロジェクト' },
  { path: '/ai-chat', icon: MessageSquareText, label: 'AIチャット' },
  { path: '/settings', icon: Settings, label: '設定' },
];

export function Sidebar() {
  const { path, navigate } = useRouter();
  const { currentUser, notifications } = useStore();
  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <aside className="sidebar">
      <div className="sidebar__logo" onClick={() => navigate('/')} style={{ cursor: 'pointer' }}>
        <div className="sidebar__logo-icon">
          <Sparkles size={20} color="#fff" />
        </div>
        <span className="sidebar__logo-text">ProjectPilot</span>
      </div>

      <nav className="sidebar__nav">
        {navItems.map((item) => {
          const isActive = item.path === '/' ? path === '/' : path.startsWith(item.path);
          return (
            <button
              key={item.path}
              className={`sidebar__nav-item ${isActive ? 'sidebar__nav-item--active' : ''}`}
              onClick={() => navigate(item.path)}
            >
              <item.icon size={20} className="sidebar__nav-icon" />
              <span>{item.label}</span>
              {item.path === '/' && unreadCount > 0 && (
                <span className="badge badge--purple" style={{ marginLeft: 'auto' }}>{unreadCount}</span>
              )}
            </button>
          );
        })}
      </nav>

      {currentUser && (
        <div className="sidebar__user">
          <div className="sidebar__avatar">
            {currentUser.name.charAt(0)}
          </div>
          <div className="sidebar__user-info">
            <div className="sidebar__user-name">{currentUser.name}</div>
            <div className="sidebar__user-role">{currentUser.role}</div>
          </div>
          <button
            className="btn btn--ghost btn--icon btn--sm"
            onClick={() => { store.logout(); navigate('/login'); }}
            style={{ marginLeft: 'auto' }}
            title="ログアウト"
          >
            <LogOut size={16} />
          </button>
        </div>
      )}
    </aside>
  );
}
