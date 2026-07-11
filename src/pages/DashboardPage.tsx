import { useState, useEffect } from 'react';
import { useRouter } from '../router/Router';
import { useStore } from '../hooks/useStore';
import { store } from '../store/store';
import { generateDailyRecommendation, analyzePriorities } from '../services/aiService';
import {
  CheckCircle2, Clock, AlertTriangle, ListTodo, Sparkles, Bell, RefreshCw
} from 'lucide-react';
import { Layout } from '../components/layout/Layout';

export function DashboardPage() {
  const { navigate } = useRouter();
  const { currentUser, tasks, dailyRecommendations, recommendations, notifications } = useStore();
  const [isGenerating, setIsGenerating] = useState(false);

  useEffect(() => {
    if (!currentUser) {
      navigate('/login');
    }
  }, [currentUser, navigate]);

  if (!currentUser) return null;

  const todayStr = new Date().toISOString().split('T')[0];
  const todayRec = dailyRecommendations.find(r => r.date === todayStr);

  // Compute Stats
  const totalTasks = tasks.length;
  const completedTasks = tasks.filter(t => t.status === 'done').length;
  const inProgressTasks = tasks.filter(t => t.status === 'in_progress').length;
  
  // Calculate high risk tasks: tasks that are active and have high priority or are past/close to due
  const highRiskCount = tasks.filter(t => {
    if (t.status === 'done') return false;
    if (t.dueDate) {
      const daysUntilDue = Math.ceil((new Date(t.dueDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24));
      const estimatedDays = (t.estimatedHours || 4) / 6;
      if (daysUntilDue < estimatedDays) return true;
    }
    return false;
  }).length;

  const handleGenerateRec = async () => {
    setIsGenerating(true);
    try {
      // Analyze priorities and save them to the store
      const recs = await analyzePriorities(tasks);
      store.setRecommendations(recs);
      // Generate daily recommendation and save it to the store
      const dailyRec = await generateDailyRecommendation(tasks, currentUser.id);
      store.setDailyRecommendation(dailyRec);
      
      // Add notification for the recommendation
      store.addNotification({
        userId: currentUser.id,
        type: 'ai_recommendation',
        title: 'AI推薦が更新されました',
        message: '本日取り組むべき最適なタスク提案が作成されました。',
        read: false
      });
    } catch (e) {
      console.error(e);
    } finally {
      setIsGenerating(false);
    }
  };

  // Get tasks matching the recommendation ids
  const recommendedTasks = todayRec 
    ? todayRec.taskIds.map(id => tasks.find(t => t.id === id)).filter((t): t is typeof tasks[0] => !!t)
    : [];

  const getJapaneseDateString = () => {
    const d = new Date();
    const year = d.getFullYear();
    const month = d.getMonth() + 1;
    const date = d.getDate();
    const dayOfWeek = ['日', '月', '火', '水', '木', '金', '土'][d.getDay()];
    return `${year}年${month}月${date}日 (${dayOfWeek})`;
  };

  return (
    <Layout>
      <div className="page-header" style={{ marginBottom: 'var(--space-6)' }}>
        <div>
          <h1 className="page-title">ダッシュボード</h1>
          <p className="page-subtitle">{getJapaneseDateString()} — 本日の業務概要</p>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="dashboard-grid">
        <div className="glass-card stat-card">
          <div className="stat-card__icon" style={{ backgroundColor: 'rgba(59, 130, 246, 0.15)', color: 'var(--color-accent-blue)' }}>
            <ListTodo size={20} />
          </div>
          <span className="stat-card__value">{totalTasks}</span>
          <span className="stat-card__label">全タスク数</span>
        </div>

        <div className="glass-card stat-card">
          <div className="stat-card__icon" style={{ backgroundColor: 'rgba(16, 185, 129, 0.15)', color: 'var(--color-accent-green)' }}>
            <CheckCircle2 size={20} />
          </div>
          <span className="stat-card__value">{completedTasks}</span>
          <span className="stat-card__label">完了タスク</span>
        </div>

        <div className="glass-card stat-card">
          <div className="stat-card__icon" style={{ backgroundColor: 'rgba(245, 158, 11, 0.15)', color: 'var(--color-accent-amber)' }}>
            <Clock size={20} />
          </div>
          <span className="stat-card__value">{inProgressTasks}</span>
          <span className="stat-card__label">進行中タスク</span>
        </div>

        <div className="glass-card stat-card">
          <div className="stat-card__icon" style={{ backgroundColor: 'rgba(244, 63, 94, 0.15)', color: 'var(--color-accent-rose)' }}>
            <AlertTriangle size={20} />
          </div>
          <span className="stat-card__value">{highRiskCount}</span>
          <span className="stat-card__label">高リスクタスク</span>
        </div>
      </div>

      {/* Main Grid */}
      <div className="dashboard-main">
        {/* Left Side: Daily Recommendations */}
        <section>
          <div className="section-title">
            <Sparkles size={18} className="text-gradient" />
            <h2>今日のおすすめタスク</h2>
            {todayRec && (
              <button 
                className="btn btn--ghost btn--sm" 
                onClick={handleGenerateRec} 
                disabled={isGenerating}
                style={{ marginLeft: 'auto', gap: 'var(--space-1)' }}
              >
                <RefreshCw size={14} className={isGenerating ? 'spin-icon' : ''} />
                再分析
              </button>
            )}
          </div>

          {isGenerating ? (
            <div className="glass-card" style={{ padding: 'var(--space-8)', textAlign: 'center' }}>
              <RefreshCw className="spin-icon" size={32} style={{ margin: '0 auto var(--space-4) auto', color: 'var(--color-accent-purple)' }} />
              <p style={{ color: 'var(--color-text-secondary)' }}>AIがタスクを分析して最適な優先順位を計算しています...</p>
            </div>
          ) : todayRec ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
              {/* Summary message */}
              <div className="glass-card" style={{ padding: 'var(--space-4)', borderLeft: '3px solid var(--color-accent-cyan)' }}>
                <p style={{ whiteSpace: 'pre-wrap', fontSize: 'var(--font-size-sm)', lineHeight: '1.6' }}>
                  {todayRec.summary}
                </p>
              </div>

              {recommendedTasks.map((task) => {
                const rec = recommendations.find(r => r.taskId === task.id);
                return (
                  <div key={task.id} className="glass-card ai-rec-card">
                    <div className="ai-rec-card__header">
                      <h3 className="ai-rec-card__title">{task.title}</h3>
                      <div style={{ display: 'flex', gap: 'var(--space-2)' }}>
                        <span className={`badge ${
                          task.priority === 'high' ? 'badge--rose' : task.priority === 'medium' ? 'badge--amber' : 'badge--blue'
                        }`}>
                          {task.priority === 'high' ? '優先度:高' : task.priority === 'medium' ? '優先度:中' : '優先度:低'}
                        </span>
                        {rec && rec.riskLevel === 'high' && (
                          <span className="badge badge--rose" style={{ display: 'flex', alignItems: 'center', gap: '2px' }}>
                            <AlertTriangle size={10} /> 危険
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="ai-rec-card__body">
                      {task.description || '詳細なし'}
                    </div>
                    {rec && (
                      <div className="ai-rec-card__reason">
                        <strong>AI分析の理由:</strong> {rec.reason}
                        {rec.riskReason && <div style={{ marginTop: '4px', color: 'var(--color-accent-rose)' }}>⚠️ {rec.riskReason}</div>}
                      </div>
                    )}
                    <div className="ai-rec-card__meta">
                      <span>予定工数: {rec?.estimatedTime || `${task.estimatedHours || 4}時間`}</span>
                      {task.dueDate && (
                        <span>期日: {new Date(task.dueDate).toLocaleDateString('ja-JP')}</span>
                      )}
                      <button 
                        className="btn btn--secondary btn--sm" 
                        style={{ marginLeft: 'auto' }}
                        onClick={() => navigate(`/projects/${task.projectId}`)}
                      >
                        プロジェクトを開く
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="glass-card" style={{ padding: 'var(--space-8)', textAlign: 'center' }}>
              <Sparkles size={36} style={{ margin: '0 auto var(--space-4) auto', color: 'var(--color-text-tertiary)' }} />
              <p style={{ marginBottom: 'var(--space-5)', color: 'var(--color-text-secondary)' }}>
                本日のタスク分析を実行していません。AIがあなたに最適なタスクをご提案します。
              </p>
              <button className="btn btn--primary" onClick={handleGenerateRec}>
                <Sparkles size={16} />
                AI分析を実行
              </button>
            </div>
          )}
        </section>

        {/* Right Side: Notifications */}
        <section>
          <div className="section-title">
            <Bell size={18} style={{ color: 'var(--color-accent-purple)' }} />
            <h2>お知らせ・通知</h2>
          </div>

          <div className="glass-card" style={{ padding: 'var(--space-4)', display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
            {notifications.length === 0 ? (
              <p style={{ padding: 'var(--space-4)', textAlign: 'center', color: 'var(--color-text-tertiary)', fontSize: 'var(--font-size-sm)' }}>
                新しい通知はありません
              </p>
            ) : (
              notifications.slice(0, 5).map((notif) => (
                <div 
                  key={notif.id} 
                  className={`notification-item ${!notif.read ? 'notification-item--unread' : ''}`}
                  onClick={() => store.markNotificationRead(notif.id)}
                  style={{ 
                    padding: 'var(--space-3)', 
                    borderRadius: 'var(--radius-sm)', 
                    background: notif.read ? 'transparent' : 'rgba(168, 85, 247, 0.08)',
                    border: '1px solid',
                    borderColor: notif.read ? 'transparent' : 'rgba(168, 85, 247, 0.15)',
                    cursor: 'pointer',
                    transition: 'all var(--transition-fast)'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: 'var(--space-2)' }}>
                    <div style={{ marginTop: '2px' }}>
                      {notif.type === 'ai_recommendation' && <Sparkles size={14} style={{ color: 'var(--color-accent-purple)' }} />}
                      {notif.type === 'task_due' && <AlertTriangle size={14} style={{ color: 'var(--color-accent-rose)' }} />}
                      {notif.type === 'task_assigned' && <CheckCircle2 size={14} style={{ color: 'var(--color-accent-blue)' }} />}
                      {notif.type === 'project_update' && <ListTodo size={14} style={{ color: 'var(--color-accent-green)' }} />}
                    </div>
                    <div>
                      <div style={{ fontWeight: 'var(--font-weight-medium)', fontSize: 'var(--font-size-sm)', display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
                        {notif.title}
                        {!notif.read && <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: 'var(--color-accent-purple)' }} />}
                      </div>
                      <div style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-secondary)', marginTop: '2px' }}>
                        {notif.message}
                      </div>
                      <div style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-tertiary)', marginTop: '4px' }}>
                        {new Date(notif.createdAt).toLocaleTimeString('ja-JP', { hour: '2-digit', minute: '2-digit' })}
                      </div>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>
      </div>

      <style dangerouslySetInnerHTML={{__html: `
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        .spin-icon {
          animation: spin 1s linear infinite;
        }
      `}} />
    </Layout>
  );
}
