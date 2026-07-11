import type { AppState, Project, Task, AIRecommendation, DailyRecommendation, Notification, ChatMessage, User } from '../types';

const STORAGE_KEY = 'projectpilot_state';

const generateId = (): string => {
  return Date.now().toString(36) + Math.random().toString(36).substring(2, 9);
};

const demoUsers: User[] = [
  { id: 'user-1', name: '田中 太郎', email: 'tanaka@example.com', role: 'フルスタックエンジニア', createdAt: '2024-01-15T09:00:00Z' },
  { id: 'user-2', name: '佐藤 花子', email: 'sato@example.com', role: 'フロントエンドエンジニア', createdAt: '2024-01-20T09:00:00Z' },
  { id: 'user-3', name: '鈴木 一郎', email: 'suzuki@example.com', role: 'バックエンドエンジニア', createdAt: '2024-02-01T09:00:00Z' },
];

const demoProjects: Project[] = [
  {
    id: 'proj-1',
    name: 'ECサイト リニューアル',
    description: '既存ECサイトのUI/UXを刷新し、モバイルファーストのレスポンシブデザインに移行するプロジェクト。',
    status: 'active',
    ownerId: 'user-1',
    memberIds: ['user-1', 'user-2', 'user-3'],
    createdAt: '2024-06-01T09:00:00Z',
    updatedAt: '2024-07-10T15:30:00Z',
  },
  {
    id: 'proj-2',
    name: 'AI チャットボット開発',
    description: 'カスタマーサポート向けのAIチャットボットを開発。自然言語処理を活用した自動応答システム。',
    status: 'active',
    ownerId: 'user-1',
    memberIds: ['user-1', 'user-3'],
    createdAt: '2024-07-01T09:00:00Z',
    updatedAt: '2024-07-10T12:00:00Z',
  },
  {
    id: 'proj-3',
    name: '社内ツール改善',
    description: '社内で使用している管理ツールの改善。ダッシュボードの追加と通知機能の強化。',
    status: 'active',
    ownerId: 'user-2',
    memberIds: ['user-1', 'user-2'],
    createdAt: '2024-05-15T09:00:00Z',
    updatedAt: '2024-07-09T18:00:00Z',
  },
];

const today = new Date();
const formatDate = (d: Date) => d.toISOString();
const addDays = (days: number) => { const d = new Date(today); d.setDate(d.getDate() + days); return formatDate(d); };

const demoTasks: Task[] = [
  { id: 'task-1', projectId: 'proj-1', title: 'トップページ デザイン作成', description: 'モバイルファーストのトップページデザインをFigmaで作成する', status: 'done', priority: 'high', assigneeId: 'user-2', dueDate: addDays(-2), estimatedHours: 8, tags: ['デザイン', 'UI'], createdAt: '2024-06-15T09:00:00Z', updatedAt: '2024-07-08T17:00:00Z' },
  { id: 'task-2', projectId: 'proj-1', title: '商品一覧API実装', description: '商品一覧のREST APIエンドポイントを実装。ページネーション、フィルタリング対応', status: 'in_progress', priority: 'high', assigneeId: 'user-3', dueDate: addDays(2), estimatedHours: 12, tags: ['API', 'バックエンド'], createdAt: '2024-06-20T09:00:00Z', updatedAt: '2024-07-10T10:00:00Z' },
  { id: 'task-3', projectId: 'proj-1', title: '決済フロー実装', description: 'Stripe連携による決済フローの実装', status: 'todo', priority: 'high', assigneeId: 'user-1', dueDate: addDays(5), estimatedHours: 16, tags: ['決済', '重要'], createdAt: '2024-07-01T09:00:00Z', updatedAt: '2024-07-01T09:00:00Z' },
  { id: 'task-4', projectId: 'proj-1', title: 'レスポンシブ対応', description: '全ページのレスポンシブデザイン対応', status: 'todo', priority: 'medium', assigneeId: 'user-2', dueDate: addDays(7), estimatedHours: 10, tags: ['UI', 'CSS'], createdAt: '2024-07-05T09:00:00Z', updatedAt: '2024-07-05T09:00:00Z' },
  { id: 'task-5', projectId: 'proj-1', title: 'パフォーマンス最適化', description: 'Lighthouse スコア90以上を目指す', status: 'todo', priority: 'low', assigneeId: 'user-1', dueDate: addDays(14), estimatedHours: 6, tags: ['最適化'], createdAt: '2024-07-08T09:00:00Z', updatedAt: '2024-07-08T09:00:00Z' },
  { id: 'task-6', projectId: 'proj-2', title: 'NLPモデル選定', description: '使用するNLPモデルの調査・選定。GPT-4, Claude, Gemini等を比較', status: 'done', priority: 'high', assigneeId: 'user-1', dueDate: addDays(-5), estimatedHours: 4, tags: ['AI', 'リサーチ'], createdAt: '2024-07-02T09:00:00Z', updatedAt: '2024-07-05T14:00:00Z' },
  { id: 'task-7', projectId: 'proj-2', title: 'チャットUI構築', description: 'リアルタイムチャットUIの構築。WebSocket対応', status: 'in_progress', priority: 'medium', assigneeId: 'user-1', dueDate: addDays(3), estimatedHours: 8, tags: ['UI', 'フロントエンド'], createdAt: '2024-07-03T09:00:00Z', updatedAt: '2024-07-10T11:00:00Z' },
  { id: 'task-8', projectId: 'proj-2', title: 'FAQ データベース作成', description: 'よくある質問と回答のデータベースを整備', status: 'todo', priority: 'medium', assigneeId: 'user-3', dueDate: addDays(6), estimatedHours: 6, tags: ['データ'], createdAt: '2024-07-05T09:00:00Z', updatedAt: '2024-07-05T09:00:00Z' },
  { id: 'task-9', projectId: 'proj-2', title: 'テスト自動化', description: 'チャットボットの応答品質テストを自動化', status: 'todo', priority: 'low', assigneeId: 'user-3', dueDate: addDays(10), estimatedHours: 8, tags: ['テスト', 'CI/CD'], createdAt: '2024-07-08T09:00:00Z', updatedAt: '2024-07-08T09:00:00Z' },
  { id: 'task-10', projectId: 'proj-3', title: 'ダッシュボード設計', description: '管理画面のダッシュボードUI設計', status: 'in_progress', priority: 'high', assigneeId: 'user-2', dueDate: addDays(1), estimatedHours: 6, tags: ['UI', 'デザイン'], createdAt: '2024-07-01T09:00:00Z', updatedAt: '2024-07-10T09:00:00Z' },
  { id: 'task-11', projectId: 'proj-3', title: '通知システム実装', description: 'Slack/メール通知の統合', status: 'todo', priority: 'medium', assigneeId: 'user-1', dueDate: addDays(4), estimatedHours: 10, tags: ['通知', 'インフラ'], createdAt: '2024-07-03T09:00:00Z', updatedAt: '2024-07-03T09:00:00Z' },
  { id: 'task-12', projectId: 'proj-3', title: 'ユーザー権限管理', description: 'ロールベースのアクセス制御(RBAC)の実装', status: 'todo', priority: 'high', assigneeId: 'user-3', dueDate: addDays(3), estimatedHours: 12, tags: ['セキュリティ', '認証'], createdAt: '2024-07-05T09:00:00Z', updatedAt: '2024-07-05T09:00:00Z' },
];

const getInitialState = (): AppState => ({
  currentUser: null,
  projects: demoProjects,
  tasks: demoTasks,
  comments: [],
  recommendations: [],
  dailyRecommendations: [],
  notifications: [
    { id: 'notif-1', userId: 'user-1', type: 'ai_recommendation', title: 'AI分析完了', message: '本日の推奨タスクが更新されました', read: false, createdAt: new Date().toISOString() },
    { id: 'notif-2', userId: 'user-1', type: 'task_due', title: '期限間近', message: '「決済フロー実装」の期限が近づいています', read: false, createdAt: new Date().toISOString() },
  ],
  chatMessages: [],
});

const loadState = (): AppState => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) return JSON.parse(saved);
  } catch (e) {
    console.error('Failed to load state:', e);
  }
  return getInitialState();
};

const saveState = (state: AppState): void => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (e) {
    console.error('Failed to save state:', e);
  }
};

type Listener = () => void;
const listeners: Set<Listener> = new Set();
const notifyListeners = () => { listeners.forEach(fn => fn()); };

let state = loadState();

export const store = {
  getState: (): AppState => state,
  subscribe: (listener: Listener): (() => void) => {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },
  login: (email: string): User | null => {
    const user = demoUsers.find(u => u.email === email) || demoUsers[0];
    state = { ...state, currentUser: user };
    saveState(state);
    notifyListeners();
    return user;
  },
  logout: () => {
    state = { ...state, currentUser: null };
    saveState(state);
    notifyListeners();
  },
  getUsers: (): User[] => demoUsers,
  createProject: (data: Omit<Project, 'id' | 'createdAt' | 'updatedAt'>): Project => {
    const project: Project = { ...data, id: generateId(), createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() };
    state = { ...state, projects: [...state.projects, project] };
    saveState(state); notifyListeners();
    return project;
  },
  updateProject: (id: string, data: Partial<Project>): void => {
    state = { ...state, projects: state.projects.map(p => p.id === id ? { ...p, ...data, updatedAt: new Date().toISOString() } : p) };
    saveState(state); notifyListeners();
  },
  deleteProject: (id: string): void => {
    state = { ...state, projects: state.projects.filter(p => p.id !== id), tasks: state.tasks.filter(t => t.projectId !== id) };
    saveState(state); notifyListeners();
  },
  createTask: (data: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>): Task => {
    const task: Task = { ...data, id: generateId(), createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() };
    state = { ...state, tasks: [...state.tasks, task] };
    saveState(state); notifyListeners();
    return task;
  },
  updateTask: (id: string, data: Partial<Task>): void => {
    state = { ...state, tasks: state.tasks.map(t => t.id === id ? { ...t, ...data, updatedAt: new Date().toISOString() } : t) };
    saveState(state); notifyListeners();
  },
  deleteTask: (id: string): void => {
    state = { ...state, tasks: state.tasks.filter(t => t.id !== id) };
    saveState(state); notifyListeners();
  },
  setRecommendations: (recs: AIRecommendation[]): void => {
    state = { ...state, recommendations: recs };
    saveState(state); notifyListeners();
  },
  setDailyRecommendation: (rec: DailyRecommendation): void => {
    state = { ...state, dailyRecommendations: [...state.dailyRecommendations.filter(r => r.date !== rec.date), rec] };
    saveState(state); notifyListeners();
  },
  addChatMessage: (msg: Omit<ChatMessage, 'id' | 'timestamp'>): ChatMessage => {
    const message: ChatMessage = { ...msg, id: generateId(), timestamp: new Date().toISOString() };
    state = { ...state, chatMessages: [...state.chatMessages, message] };
    saveState(state); notifyListeners();
    return message;
  },
  clearChatMessages: (): void => {
    state = { ...state, chatMessages: [] };
    saveState(state); notifyListeners();
  },
  markNotificationRead: (id: string): void => {
    state = { ...state, notifications: state.notifications.map(n => n.id === id ? { ...n, read: true } : n) };
    saveState(state); notifyListeners();
  },
  addNotification: (data: Omit<Notification, 'id' | 'createdAt'>): void => {
    const notification: Notification = { ...data, id: generateId(), createdAt: new Date().toISOString() };
    state = { ...state, notifications: [...state.notifications, notification] };
    saveState(state); notifyListeners();
  },
  reset: (): void => {
    state = getInitialState();
    saveState(state); notifyListeners();
  },
};
