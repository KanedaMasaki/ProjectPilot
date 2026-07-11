import { useState, useEffect } from 'react';
import { useRouter } from '../router/Router';
import { useStore } from '../hooks/useStore';
import { store } from '../store/store';
import { User as UserIcon, Bell, Database, Info } from 'lucide-react';
import { Layout } from '../components/layout/Layout';

export function SettingsPage() {
  const { navigate } = useRouter();
  const { currentUser } = useStore();

  const [emailNotifications, setEmailNotifications] = useState(true);
  const [slackNotifications, setSlackNotifications] = useState(true);
  const [aiSuggestions, setAiSuggestions] = useState(true);

  useEffect(() => {
    if (!currentUser) {
      navigate('/login');
    }
  }, [currentUser, navigate]);

  if (!currentUser) return null;

  const handleResetData = () => {
    if (confirm('すべてのデータを初期デモデータにリセットしますか？この操作は取り消せません。')) {
      store.reset();
      alert('デモデータにリセットしました。');
      navigate('/');
    }
  };

  return (
    <Layout>
      <div className="page-header" style={{ marginBottom: 'var(--space-6)' }}>
        <div>
          <h1 className="page-title">設定</h1>
          <p className="page-subtitle">アカウント設定とアプリケーション管理</p>
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
        {/* Profile Section */}
        <section className="glass-card settings-section" style={{ padding: 'var(--space-6)' }}>
          <h2 className="settings-section__title" style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
            <UserIcon size={18} style={{ color: 'var(--color-accent-blue)' }} />
            ユーザープロフィール
          </h2>
          <div className="settings-form">
            <div className="settings-row">
              <div>
                <label className="label">名前</label>
                <input type="text" className="input" value={currentUser.name} readOnly style={{ opacity: 0.8 }} />
              </div>
              <div>
                <label className="label">役割</label>
                <input type="text" className="input" value={currentUser.role} readOnly style={{ opacity: 0.8 }} />
              </div>
            </div>
            <div>
              <label className="label">メールアドレス</label>
              <input type="email" className="input" value={currentUser.email} readOnly style={{ opacity: 0.8 }} />
            </div>
            <p style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-tertiary)' }}>
              ※ デモ環境のため、ユーザープロフィールは読み取り専用です。
            </p>
          </div>
        </section>

        {/* Notifications Section */}
        <section className="glass-card settings-section" style={{ padding: 'var(--space-6)' }}>
          <h2 className="settings-section__title" style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
            <Bell size={18} style={{ color: 'var(--color-accent-purple)' }} />
            通知・アラート設定
          </h2>
          <div className="settings-form" style={{ gap: 'var(--space-4)' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: 'var(--space-2) 0' }}>
              <div>
                <span style={{ display: 'block', fontSize: 'var(--font-size-sm)', fontWeight: 'var(--font-weight-medium)' }}>メール通知</span>
                <span style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-secondary)' }}>タスク割り当てや期限接近をメールで受け取る</span>
              </div>
              <label className="switch">
                <input type="checkbox" checked={emailNotifications} onChange={(e) => setEmailNotifications(e.target.checked)} />
                <span className="slider"></span>
              </label>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: 'var(--space-2) 0', borderTop: '1px solid var(--color-border)' }}>
              <div>
                <span style={{ display: 'block', fontSize: 'var(--font-size-sm)', fontWeight: 'var(--font-weight-medium)' }}>Slack連携通知</span>
                <span style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-secondary)' }}>Slackチャンネルへプロジェクト状況を自動ポストする</span>
              </div>
              <label className="switch">
                <input type="checkbox" checked={slackNotifications} onChange={(e) => setSlackNotifications(e.target.checked)} />
                <span className="slider"></span>
              </label>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: 'var(--space-2) 0', borderTop: '1px solid var(--color-border)' }}>
              <div>
                <span style={{ display: 'block', fontSize: 'var(--font-size-sm)', fontWeight: 'var(--font-weight-medium)' }}>AI提案のアクティブ表示</span>
                <span style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-secondary)' }}>ダッシュボードやカンバンでAIレコメンデーションを自動で表示する</span>
              </div>
              <label className="switch">
                <input type="checkbox" checked={aiSuggestions} onChange={(e) => setAiSuggestions(e.target.checked)} />
                <span className="slider"></span>
              </label>
            </div>
          </div>
        </section>

        {/* Data Management Section */}
        <section className="glass-card settings-section" style={{ padding: 'var(--space-6)' }}>
          <h2 className="settings-section__title" style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
            <Database size={18} style={{ color: 'var(--color-accent-rose)' }} />
            データ管理
          </h2>
          <div className="settings-form">
            <p style={{ fontSize: 'var(--font-size-sm)', color: 'var(--color-text-secondary)' }}>
              ローカルストレージに保存されている現在のタスク、プロジェクト、チャット履歴をすべて削除し、初期状態のデモデータに復元します。
            </p>
            <div>
              <button className="btn btn--danger" onClick={handleResetData}>
                デモデータにリセット
              </button>
            </div>
          </div>
        </section>

        {/* About Section */}
        <section className="glass-card settings-section" style={{ padding: 'var(--space-6)' }}>
          <h2 className="settings-section__title" style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
            <Info size={18} style={{ color: 'var(--color-accent-cyan)' }} />
            アプリについて
          </h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)', fontSize: 'var(--font-size-sm)', color: 'var(--color-text-secondary)' }}>
            <div><strong>アプリケーション名:</strong> ProjectPilot AI</div>
            <div><strong>バージョン:</strong> 0.1.0 (MVP Dev)</div>
            <div><strong>概要:</strong> AIがチームメンバーとして機能する、次世代の意思決定支援型プロジェクト管理ツール。</div>
          </div>
        </section>
      </div>

      {/* Switch Toggle styles */}
      <style dangerouslySetInnerHTML={{__html: `
        .switch {
          position: relative;
          display: inline-block;
          width: 46px;
          height: 24px;
        }
        .switch input {
          opacity: 0;
          width: 0;
          height: 0;
        }
        .slider {
          position: absolute;
          cursor: pointer;
          top: 0; left: 0; right: 0; bottom: 0;
          background-color: rgba(255, 255, 255, 0.08);
          transition: .3s;
          border-radius: 24px;
          border: 1px solid var(--color-border);
        }
        .slider:before {
          position: absolute;
          content: "";
          height: 16px;
          width: 16px;
          left: 3px;
          bottom: 3px;
          background-color: var(--color-text-secondary);
          transition: .3s;
          border-radius: 50%;
        }
        input:checked + .slider {
          background: var(--gradient-primary);
          border-color: transparent;
        }
        input:checked + .slider:before {
          transform: translateX(22px);
          background-color: white;
        }
      `}} />
    </Layout>
  );
}
