import { useState, useEffect } from 'react';
import { useRouter } from '../router/Router';
import { useStore } from '../hooks/useStore';
import { store } from '../store/store';
import { Plus, Users, CheckCircle2, FolderKanban } from 'lucide-react';
import { Layout } from '../components/layout/Layout';
import { Modal } from '../components/ui/Modal';

export function ProjectListPage() {
  const { navigate } = useRouter();
  const { currentUser, projects, tasks } = useStore();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');

  useEffect(() => {
    if (!currentUser) {
      navigate('/login');
    }
  }, [currentUser, navigate]);

  if (!currentUser) return null;

  const handleCreateProject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    store.createProject({
      name,
      description,
      status: 'active',
      ownerId: currentUser.id,
      memberIds: [currentUser.id],
    });

    setName('');
    setDescription('');
    setIsModalOpen(false);
  };

  return (
    <Layout>
      <div className="page-header" style={{ marginBottom: 'var(--space-6)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 className="page-title">プロジェクト</h1>
          <p className="page-subtitle">チームで進行中のプロジェクト一覧</p>
        </div>
        <button className="btn btn--primary" onClick={() => setIsModalOpen(true)}>
          <Plus size={16} />
          新規作成
        </button>
      </div>

      <div className="project-grid">
        {projects.map((project) => {
          const projectTasks = tasks.filter(t => t.projectId === project.id);
          const totalTasks = projectTasks.length;
          const completedTasks = projectTasks.filter(t => t.status === 'done').length;
          const progress = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

          return (
            <div 
              key={project.id} 
              className="glass-card project-card"
              onClick={() => navigate(`/projects/${project.id}`)}
            >
              <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 'var(--space-3)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
                  <div className="sidebar__logo-icon" style={{ width: '32px', height: '32px', borderRadius: 'var(--radius-sm)' }}>
                    <FolderKanban size={16} color="#fff" />
                  </div>
                  <h3 className="project-card__name">{project.name}</h3>
                </div>
                <span className="badge badge--purple">進行中</span>
              </div>
              <p className="project-card__desc">{project.description}</p>
              
              {/* Progress bar */}
              <div style={{ marginBottom: 'var(--space-4)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 'var(--font-size-xs)', color: 'var(--color-text-secondary)', marginBottom: 'var(--space-1)' }}>
                  <span>進捗率</span>
                  <span>{progress}%</span>
                </div>
                <div style={{ height: '6px', background: 'rgba(255, 255, 255, 0.05)', borderRadius: 'var(--radius-full)', overflow: 'hidden' }}>
                  <div style={{ height: '100%', width: `${progress}%`, background: 'var(--gradient-primary)', borderRadius: 'var(--radius-full)', transition: 'width 0.4s ease' }} />
                </div>
              </div>

              <div className="project-card__stats">
                <div className="project-card__stat">
                  <CheckCircle2 size={14} />
                  <span>タスク: {completedTasks} / {totalTasks}</span>
                </div>
                <div className="project-card__stat" style={{ marginLeft: 'auto' }}>
                  <Users size={14} />
                  <span>メンバー: {project.memberIds.length}人</span>
                </div>
              </div>
            </div>
          );
        })}

        {/* Dash border add project card */}
        <div 
          className="glass-card project-card project-card--new"
          onClick={() => setIsModalOpen(true)}
          style={{ 
            display: 'flex', 
            flexDirection: 'column', 
            alignItems: 'center', 
            justifyContent: 'center', 
            minHeight: '200px', 
            border: '2px dashed var(--color-border)', 
            cursor: 'pointer',
            textAlign: 'center',
            padding: 'var(--space-6)'
          }}
        >
          <div style={{ width: '48px', height: '48px', borderRadius: '50%', background: 'rgba(168, 85, 247, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 'var(--space-3)' }}>
            <Plus size={24} style={{ color: 'var(--color-accent-purple)' }} />
          </div>
          <span style={{ fontSize: 'var(--font-size-sm)', fontWeight: 'var(--font-weight-medium)', color: 'var(--color-text-secondary)' }}>
            新しいプロジェクトを追加
          </span>
        </div>
      </div>

      {/* Create project modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="プロジェクト新規作成"
      >
        <form onSubmit={handleCreateProject} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
          <div>
            <label className="label">プロジェクト名</label>
            <input 
              type="text" 
              className="input" 
              value={name} 
              onChange={(e) => setName(e.target.value)} 
              placeholder="例: 新規モバイルアプリ開発"
              required 
            />
          </div>
          <div>
            <label className="label">説明</label>
            <textarea 
              className="input textarea" 
              value={description} 
              onChange={(e) => setDescription(e.target.value)} 
              placeholder="プロジェクトの目的や概要を入力してください..."
              required
            />
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 'var(--space-3)', marginTop: 'var(--space-2)' }}>
            <button type="button" className="btn btn--secondary" onClick={() => setIsModalOpen(false)}>
              キャンセル
            </button>
            <button type="submit" className="btn btn--primary">
              作成する
            </button>
          </div>
        </form>
      </Modal>
    </Layout>
  );
}
