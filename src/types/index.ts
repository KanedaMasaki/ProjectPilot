export type TaskStatus = 'todo' | 'in_progress' | 'done';
export type TaskPriority = 'high' | 'medium' | 'low';
export type ProjectStatus = 'active' | 'archived' | 'completed';

export interface User {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  role: string;
  createdAt: string;
}

export interface Project {
  id: string;
  name: string;
  description: string;
  status: ProjectStatus;
  ownerId: string;
  memberIds: string[];
  createdAt: string;
  updatedAt: string;
}

export interface Task {
  id: string;
  projectId: string;
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  assigneeId?: string;
  dueDate?: string;
  estimatedHours?: number;
  tags: string[];
  createdAt: string;
  updatedAt: string;
}

export interface Comment {
  id: string;
  taskId: string;
  userId: string;
  content: string;
  createdAt: string;
}

export interface AIRecommendation {
  id: string;
  taskId: string;
  priorityScore: number;
  reason: string;
  suggestedOrder: number;
  estimatedTime: string;
  riskLevel: 'low' | 'medium' | 'high';
  riskReason?: string;
  createdAt: string;
}

export interface DailyRecommendation {
  id: string;
  userId: string;
  date: string;
  taskIds: string[];
  summary: string;
  totalEstimatedHours: number;
  createdAt: string;
}

export interface Notification {
  id: string;
  userId: string;
  type: 'task_assigned' | 'task_due' | 'ai_recommendation' | 'project_update';
  title: string;
  message: string;
  read: boolean;
  createdAt: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'ai';
  content: string;
  projectId?: string;
  timestamp: string;
}

export interface AppState {
  currentUser: User | null;
  projects: Project[];
  tasks: Task[];
  comments: Comment[];
  recommendations: AIRecommendation[];
  dailyRecommendations: DailyRecommendation[];
  notifications: Notification[];
  chatMessages: ChatMessage[];
}
