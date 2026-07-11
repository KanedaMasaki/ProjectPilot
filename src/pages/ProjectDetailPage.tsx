import { useState, useEffect } from 'react';
import { useRouter } from '../router/Router';
import { useStore } from '../hooks/useStore';
import { store } from '../store/store';
import { analyzePriorities, splitTask } from '../services/aiService';
import {
  Plus, Clock, AlertTriangle, Flag, Sparkles, Trash2, Calendar, RefreshCw
} from 'lucide-react';
import { Layout } from '../components/layout/Layout';
import { Modal } from '../components/ui/Modal';
import type { Task, TaskPriority, TaskStatus } from '../types';

export function ProjectDetailPage() {
  const { params, navigate } = useRouter();
  const { currentUser, projects, tasks, recommendations } = useStore();
  
  const projectId = params.id;
  const project = projects.find(p => p.id === projectId);
  const projectTasks = tasks.filter(t => t.projectId === projectId);

  // Modals state
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);

  // Form states
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<TaskPriority>('medium');
  const [status, setStatus] = useState<TaskStatus>('todo');
  const [assigneeId, setAssigneeId] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [estimatedHours, setEstimatedHours] = useState<number>(4);

  // Loading states
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isSplitting, setIsSplitting] = useState(false);

  useEffect(() => {
    if (!currentUser) {
      navigate('/login');
    }
  }, [currentUser, navigate]);

  if (!currentUser) return null;
  if (!project) {
    return (
      <Layout>
        <div style={{ padding: 'var(--space-6)', textAlign: 'center' }}>
          <h2>プロジェクトが見つかりません</h2>
          <button className="btn btn--secondary" style={{ marginTop: 'var(--space-4)' }} onClick={() => navigate('/projects')}>
            プロジェクト一覧に戻る
          </button>
        </div>
      </Layout>
    );
  }

  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    store.createTask({
      projectId,
      title,
      description,
      status: 'todo',
      priority,
      assigneeId: assigneeId || undefined,
      dueDate: dueDate || undefined,
      estimatedHours: Number(estimatedHours) || undefined,
      tags: [],
    });

    // Reset form
    setTitle('');
    setDescription('');
    setPriority('medium');
    setAssigneeId('');
    setDueDate('');
    setEstimatedHours(4);
    setIsAddModalOpen(false);
  };

  const handleOpenEditModal = (task: Task) => {
    setSelectedTask(task);
    setTitle(task.title);
    setDescription(task.description);
    setPriority(task.priority);
    setStatus(task.status);
    setAssigneeId(task.assigneeId || '');
    setDueDate(task.dueDate ? task.dueDate.split('T')[0] : '');
    setEstimatedHours(task.estimatedHours || 4);
    setIsEditModalOpen(true);
  };

  const handleUpdateTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTask || !title.trim()) return;

    store.updateTask(selectedTask.id, {
      title,
      description,
      priority,
      status,
      assigneeId: assigneeId || undefined,
      dueDate: dueDate || undefined,
      estimatedHours: Number(estimatedHours) || undefined,
    });

    setIsEditModalOpen(false);
    setSelectedTask(null);
  };

  const handleDeleteTask = () => {
    if (!selectedTask) return;
    if (confirm('このタスクを削除しますか？')) {
      store.deleteTask(selectedTask.id);
      setIsEditModalOpen(false);
      setSelectedTask(null);
    }
  };

  const handleAnalyzePriorities = async () => {
    setIsAnalyzing(true);
    try {
      const recs = await analyzePriorities(projectTasks);
      store.setRecommendations(recs);
      
      store.addNotification({
        userId: currentUser.id,
        type: 'ai_recommendation',
        title: '優先順位分析完了',
        message: `「${project.name}」の優先順位とリスク分析が更新されました。`,
        read: false
      });
    } catch (e) {
      console.error(e);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleSplitTask = async () => {
    if (!selectedTask) return;
    setIsSplitting(true);
    try {
      const subtasks = await splitTask(selectedTask);
      
      // Create subtasks
      for (const sub of subtasks) {
        store.createTask(sub);
      }
      
      // Delete parent task
      store.deleteTask(selectedTask.id);

      store.addNotification({
        userId: currentUser.id,
        type: 'ai_recommendation',
        title: 'タスクの自動分割完了',
        message: `「${selectedTask.title}」を${subtasks.length}個のサブタスクに分割しました。`,
        read: false
      });

      setIsEditModalOpen(false);
      setSelectedTask(null);
    } catch (e) {
      console.error(e);
    } finally {
      setIsSplitting(false);
    }
  };

  const users = store.getUsers();

  const columns: { title: string; status: TaskStatus }[] = [
    { title: '未着手 (Todo)', status: 'todo' },
    { title: '進行中 (In Progress)', status: 'in_progress' },
    { title: '完了 (Done)', status: 'done' },
  ];

  return (
    <Layout>
      <div className="page-header" style={{ marginBottom: 'var(--space-6)', display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'flex-start', gap: 'var(--space-4)' }}>
        <div style={{ flex: 1, minWidth: '300px' }}>
          <h1 className="page-title">{project.name}</h1>
          <p className="page-subtitle">{project.description}</p>
        </div>
        <div style={{ display: 'flex', gap: 'var(--space-3)' }}>
          <button className="btn btn--secondary" onClick={handleAnalyzePriorities} disabled={isAnalyzing}>
            {isAnalyzing ? (
              <>
                <RefreshCw size={16} className="spin-icon" />
                AI分析中...
              </>
            ) : (
              <>
                <Sparkles size={16} style={{ color: 'var(--color-accent-purple)' }} />
                AI優先順位分析
              </>
            )}
          </button>
          <button className="btn btn--primary" onClick={() => setIsAddModalOpen(true)}>
            <Plus size={16} />
            タスク追加
          </button>
        </div>
      </div>

      {/* Kanban Board */}
      <div className="kanban">
        {columns.map((col) => {
          const colTasks = projectTasks.filter(t => t.status === col.status);
          return (
            <div key={col.status} className="kanban__column">
              <div className="kanban__column-header">
                <span>{col.title}</span>
                <span className="kanban__column-count">{colTasks.length}</span>
              </div>

              <div className="kanban__cards">
                {colTasks.map((task) => {
                  const assignee = users.find(u => u.id === task.assigneeId);
                  const rec = recommendations.find(r => r.taskId === task.id);
                  
                  return (
                    <div 
                      key={task.id} 
                      className="glass-card task-card"
                      onClick={() => handleOpenEditModal(task)}
                    >
                      <h4 className="task-card__title">{task.title}</h4>
                      
                      {/* AI recommendations badges inside task card */}
                      {rec && task.status !== 'done' && (
                        <div className="task-card__ai-tag" style={{ display: 'flex', flexDirection: 'column', gap: '2px', marginBottom: 'var(--space-2)' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '10px', color: 'var(--color-accent-purple)', fontWeight: 'var(--font-weight-medium)' }}>
                            <Sparkles size={10} />
                            AI推薦順位: #{rec.suggestedOrder} (スコア: {rec.priorityScore})
                          </div>
                          {rec.riskLevel === 'high' && (
                            <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '10px', color: 'var(--color-accent-rose)', fontWeight: 'var(--font-weight-medium)' }}>
                              <AlertTriangle size={10} />
                              遅延リスク高
                            </div>
                          )}
                        </div>
                      )}

                      <div className="task-card__meta">
                        <span className={`task-card__priority task-card__priority--${task.priority}`}>
                          <Flag size={12} />
                          {task.priority === 'high' ? '高' : task.priority === 'medium' ? '中' : '低'}
                        </span>
                        {task.dueDate && (
                          <span className="task-card__due">
                            <Calendar size={12} />
                            {new Date(task.dueDate).toLocaleDateString('ja-JP', { month: '2-digit', day: '2-digit' })}
                          </span>
                        )}
                        {task.estimatedHours && (
                          <span className="task-card__due" style={{ fontSize: '10px' }}>
                            <Clock size={12} />
                            {task.estimatedHours}h
                          </span>
                        )}
                        {assignee && (
                          <div className="task-card__assignee" title={assignee.name}>
                            {assignee.name.charAt(0)}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {/* Add Task Modal */}
      <Modal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        title="新規タスク追加"
      >
        <form onSubmit={handleAddTask} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
          <div>
            <label className="label">タスク名</label>
            <input 
              type="text" 
              className="input" 
              value={title} 
              onChange={(e) => setTitle(e.target.value)} 
              placeholder="タスクの名前を入力してください..."
              required 
            />
          </div>
          <div>
            <label className="label">説明</label>
            <textarea 
              className="input textarea" 
              value={description} 
              onChange={(e) => setDescription(e.target.value)} 
              placeholder="タスクの詳細情報..."
            />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-3)' }}>
            <div>
              <label className="label">優先度</label>
              <select className="select" style={{ width: '100%' }} value={priority} onChange={(e) => setPriority(e.target.value as TaskPriority)}>
                <option value="high">高 (High)</option>
                <option value="medium">中 (Medium)</option>
                <option value="low">低 (Low)</option>
              </select>
            </div>
            <div>
              <label className="label">担当者</label>
              <select className="select" style={{ width: '100%' }} value={assigneeId} onChange={(e) => setAssigneeId(e.target.value)}>
                <option value="">未設定</option>
                {users.map(u => (
                  <option key={u.id} value={u.id}>{u.name} ({u.role})</option>
                ))}
              </select>
            </div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-3)' }}>
            <div>
              <label className="label">期限日</label>
              <input 
                type="date" 
                className="input" 
                value={dueDate} 
                onChange={(e) => setDueDate(e.target.value)} 
              />
            </div>
            <div>
              <label className="label">推定工数 (時間)</label>
              <input 
                type="number" 
                className="input" 
                value={estimatedHours} 
                onChange={(e) => setEstimatedHours(Number(e.target.value))} 
                min={1}
              />
            </div>
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 'var(--space-3)', marginTop: 'var(--space-2)' }}>
            <button type="button" className="btn btn--secondary" onClick={() => setIsAddModalOpen(false)}>
              キャンセル
            </button>
            <button type="submit" className="btn btn--primary">
              追加する
            </button>
          </div>
        </form>
      </Modal>

      {/* Edit/Update Task Modal */}
      <Modal
        isOpen={isEditModalOpen}
        onClose={() => { setIsEditModalOpen(false); setSelectedTask(null); }}
        title="タスクの編集・操作"
      >
        {selectedTask && (
          <form onSubmit={handleUpdateTask} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
            {/* AI Action Box */}
            {selectedTask.status !== 'done' && (
              <div className="glass-card" style={{ padding: 'var(--space-4)', border: '1px solid rgba(168, 85, 247, 0.3)', background: 'rgba(168, 85, 247, 0.04)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                  <span style={{ fontSize: 'var(--font-size-sm)', fontWeight: 'var(--font-weight-semibold)', color: 'var(--color-text-primary)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <Sparkles size={14} style={{ color: 'var(--color-accent-purple)' }} />
                    AIタスク分割
                  </span>
                  <span style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-secondary)' }}>
                    大きめのタスクを細かいサブタスクへ自動で切り分けます。
                  </span>
                </div>
                <button 
                  type="button" 
                  className="btn btn--secondary btn--sm" 
                  onClick={handleSplitTask}
                  disabled={isSplitting}
                  style={{ borderColor: 'rgba(168, 85, 247, 0.4)', color: 'var(--color-accent-purple)' }}
                >
                  {isSplitting ? <RefreshCw size={14} className="spin-icon" /> : <Sparkles size={14} />}
                  自動分割
                </button>
              </div>
            )}

            <div>
              <label className="label">タスク名</label>
              <input 
                type="text" 
                className="input" 
                value={title} 
                onChange={(e) => setTitle(e.target.value)} 
                required 
              />
            </div>
            <div>
              <label className="label">説明</label>
              <textarea 
                className="input textarea" 
                value={description} 
                onChange={(e) => setDescription(e.target.value)} 
              />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-3)' }}>
              <div>
                <label className="label">ステータス</label>
                <select className="select" style={{ width: '100%' }} value={status} onChange={(e) => setStatus(e.target.value as TaskStatus)}>
                  <option value="todo">未着手 (Todo)</option>
                  <option value="in_progress">進行中 (In Progress)</option>
                  <option value="done">完了 (Done)</option>
                </select>
              </div>
              <div>
                <label className="label">優先度</label>
                <select className="select" style={{ width: '100%' }} value={priority} onChange={(e) => setPriority(e.target.value as TaskPriority)}>
                  <option value="high">高 (High)</option>
                  <option value="medium">中 (Medium)</option>
                  <option value="low">低 (Low)</option>
                </select>
              </div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-3)' }}>
              <div>
                <label className="label">担当者</label>
                <select className="select" style={{ width: '100%' }} value={assigneeId} onChange={(e) => setAssigneeId(e.target.value)}>
                  <option value="">未設定</option>
                  {users.map(u => (
                    <option key={u.id} value={u.id}>{u.name} ({u.role})</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="label">期限日</label>
                <input 
                  type="date" 
                  className="input" 
                  value={dueDate} 
                  onChange={(e) => setDueDate(e.target.value)} 
                />
              </div>
            </div>
            <div>
              <label className="label">推定工数 (時間)</label>
              <input 
                type="number" 
                className="input" 
                value={estimatedHours} 
                onChange={(e) => setEstimatedHours(Number(e.target.value))} 
                min={1}
              />
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 'var(--space-2)' }}>
              <button type="button" className="btn btn--danger" onClick={handleDeleteTask}>
                <Trash2 size={16} />
                削除
              </button>
              <div style={{ display: 'flex', gap: 'var(--space-3)' }}>
                <button type="button" className="btn btn--secondary" onClick={() => { setIsEditModalOpen(false); setSelectedTask(null); }}>
                  キャンセル
                </button>
                <button type="submit" className="btn btn--primary">
                  保存する
                </button>
              </div>
            </div>
          </form>
        )}
      </Modal>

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
