import type { Task, AIRecommendation, DailyRecommendation, Project } from '../types';

const generateId = (): string => Date.now().toString(36) + Math.random().toString(36).substring(2, 9);
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

function calculatePriorityScore(task: Task): number {
  let score = 0;
  if (task.priority === 'high') score += 40;
  else if (task.priority === 'medium') score += 25;
  else score += 10;
  if (task.dueDate) {
    const daysUntilDue = Math.ceil((new Date(task.dueDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24));
    if (daysUntilDue < 0) score += 50;
    else if (daysUntilDue <= 1) score += 40;
    else if (daysUntilDue <= 3) score += 30;
    else if (daysUntilDue <= 7) score += 15;
    else score += 5;
  }
  if (task.status === 'in_progress') score += 15;
  else if (task.status === 'todo') score += 5;
  if (task.estimatedHours && task.estimatedHours <= 4) score += 10;
  return Math.min(100, score);
}

function assessRisk(task: Task): { level: 'low' | 'medium' | 'high'; reason: string } {
  if (task.dueDate) {
    const daysUntilDue = Math.ceil((new Date(task.dueDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24));
    const estimatedDays = (task.estimatedHours || 4) / 6;
    if (daysUntilDue < 0) return { level: 'high', reason: '期限を過ぎています。即座に対応が必要です。' };
    if (daysUntilDue < estimatedDays) return { level: 'high', reason: `残り${daysUntilDue}日に対して推定作業日数${Math.ceil(estimatedDays)}日。期限に間に合わない可能性があります。` };
    if (daysUntilDue < estimatedDays * 1.5) return { level: 'medium', reason: 'バッファが少なく、予期しない問題が発生すると遅延リスクがあります。' };
  }
  if (task.priority === 'high' && task.status === 'todo') return { level: 'medium', reason: '高優先度タスクが未着手です。早めの着手を推奨します。' };
  return { level: 'low', reason: 'スケジュールに余裕があります。' };
}

function generateReason(task: Task, _score: number): string {
  const reasons: string[] = [];
  if (task.priority === 'high') reasons.push('高優先度のタスクです');
  if (task.dueDate) {
    const daysUntilDue = Math.ceil((new Date(task.dueDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24));
    if (daysUntilDue < 0) reasons.push(`期限を${Math.abs(daysUntilDue)}日超過しています`);
    else if (daysUntilDue <= 3) reasons.push(`期限まであと${daysUntilDue}日です`);
  }
  if (task.status === 'in_progress') reasons.push('作業中のため継続を推奨');
  if (task.estimatedHours && task.estimatedHours <= 4) reasons.push('短時間で完了可能なクイックウィン');
  if (task.tags.includes('重要')) reasons.push('重要タグが付与されています');
  if (reasons.length === 0) reasons.push('通常の優先度です');
  return reasons.join('。') + '。';
}

function estimateTime(task: Task): string {
  const hours = task.estimatedHours || Math.floor(Math.random() * 8) + 2;
  if (hours <= 2) return '約2時間';
  if (hours <= 4) return '約半日';
  if (hours <= 8) return '約1日';
  if (hours <= 16) return '約2日';
  return `約${Math.ceil(hours / 8)}日`;
}

export async function analyzePriorities(tasks: Task[]): Promise<AIRecommendation[]> {
  await delay(1500 + Math.random() * 1000);
  const activeTasks = tasks.filter(t => t.status !== 'done');
  const scored = activeTasks.map(task => ({ task, score: calculatePriorityScore(task) }));
  scored.sort((a, b) => b.score - a.score);
  return scored.map((item, index) => {
    const risk = assessRisk(item.task);
    return {
      id: generateId(), taskId: item.task.id, priorityScore: item.score,
      reason: generateReason(item.task, item.score), suggestedOrder: index + 1,
      estimatedTime: estimateTime(item.task), riskLevel: risk.level,
      riskReason: risk.reason, createdAt: new Date().toISOString(),
    };
  });
}

export async function generateDailyRecommendation(tasks: Task[], userId: string): Promise<DailyRecommendation> {
  await delay(1200 + Math.random() * 800);
  const recs = await analyzePriorities(tasks);
  const topTasks = recs.slice(0, Math.min(4, recs.length));
  const totalHours = topTasks.reduce((sum, r) => {
    const task = tasks.find(t => t.id === r.taskId);
    return sum + (task?.estimatedHours || 4);
  }, 0);
  const summaryParts = [`本日は${topTasks.length}件のタスクに集中することを推奨します。`];
  const highRisk = topTasks.filter(r => r.riskLevel === 'high');
  if (highRisk.length > 0) summaryParts.push(`⚠️ ${highRisk.length}件のタスクにリスクが検出されています。優先的に対処してください。`);
  const inProgress = tasks.filter(t => t.status === 'in_progress');
  if (inProgress.length > 0) summaryParts.push(`現在${inProgress.length}件のタスクが進行中です。まず完了させることを検討してください。`);
  summaryParts.push(`推定合計作業時間: 約${totalHours}時間`);
  return {
    id: generateId(), userId, date: new Date().toISOString().split('T')[0],
    taskIds: topTasks.map(r => r.taskId), summary: summaryParts.join('\n'),
    totalEstimatedHours: totalHours, createdAt: new Date().toISOString(),
  };
}

export async function splitTask(task: Task): Promise<Omit<Task, 'id' | 'createdAt' | 'updatedAt'>[]> {
  await delay(1000 + Math.random() * 500);
  const subtaskTemplates: Record<string, string[]> = {
    'デザイン': ['ワイヤーフレーム作成', 'デザインカンプ作成', 'デザインレビュー', 'フィードバック反映'],
    'API': ['API設計・エンドポイント定義', 'モデル定義', 'コントローラー実装', 'バリデーション実装', 'APIテスト作成'],
    'UI': ['コンポーネント設計', 'コンポーネント実装', 'スタイリング', 'レスポンシブ対応', 'UIテスト'],
    '実装': ['設計・技術調査', '基本実装', 'エラーハンドリング', 'テスト作成', 'コードレビュー'],
    'テスト': ['テスト計画作成', 'ユニットテスト', '統合テスト', 'E2Eテスト', '結果報告'],
  };
  let subtaskNames: string[] = ['調査・設計', '基本実装', 'テスト作成', 'レビュー・修正'];
  for (const [key, templates] of Object.entries(subtaskTemplates)) {
    if (task.title.includes(key) || task.tags.some(t => t.includes(key))) { subtaskNames = templates; break; }
  }
  const hoursPerSubtask = Math.max(1, Math.floor((task.estimatedHours || 8) / subtaskNames.length));
  return subtaskNames.map((name) => ({
    projectId: task.projectId, title: `${task.title} - ${name}`,
    description: `「${task.title}」のサブタスク: ${name}`, status: 'todo' as const,
    priority: task.priority, assigneeId: task.assigneeId, dueDate: task.dueDate,
    estimatedHours: hoursPerSubtask, tags: [...task.tags, 'サブタスク'],
  }));
}

const chatResponses: Record<string, string[]> = {
  greeting: [
    'こんにちは！ProjectPilot AIです。プロジェクト管理についてお手伝いします。何でも聞いてください。',
    'お疲れ様です！何かお手伝いできることはありますか？タスクの優先順位付けや進捗についてアドバイスできます。',
  ],
  priority: [
    '現在のタスクを分析しました。期限と優先度を考慮すると、まず期限の近い高優先度タスクから着手することをお勧めします。\n\nダッシュボードの「AI分析」ボタンで詳細な優先順位を確認できます。',
    'タスクの優先順位は、期限、重要度、依存関係、推定作業時間を総合的に判断しています。\n\n現在最も緊急なのは期限間近のタスクです。プロジェクト詳細画面でAI分析を実行してみてください。',
  ],
  progress: [
    'プロジェクトの進捗を確認しました。\n\n全体的に順調に進んでいますが、いくつかのタスクで遅延リスクを検出しています。特に期限が近いタスクに注意が必要です。\n\nカンバンボードで現在のステータスを確認してみてください。',
    '現在の進捗状況をまとめます：\n\n- 完了タスク: 順調に消化中\n- 進行中: 予定通り進行\n- 未着手: いくつかの高優先度タスクの着手推奨\n\nリスクのあるタスクはダッシュボードで確認できます。',
  ],
  help: [
    '以下の機能でサポートできます：\n\n🎯 **優先順位分析** — タスクの優先順位をAIが判定\n📋 **タスク分割** — 大きなタスクをサブタスクに分割\n📊 **今日の提案** — 本日取り組むべきタスクを提案\n💬 **相談** — 進め方に迷ったらいつでも相談\n\n何について詳しく知りたいですか？',
  ],
  estimate: [
    'タスクの見積りについてですね。\n\n一般的に、見積りには以下のアプローチをお勧めします：\n\n1. **分割**: 大きなタスクは2〜4時間単位に分割\n2. **バッファ**: 見積りの20-30%をバッファとして確保\n3. **実績ベース**: 過去の類似タスクの実績を参考にする\n\nタスクの分割機能を使って、大きなタスクを管理しやすいサイズに分けることもできます。',
  ],
  default: [
    'なるほど、理解しました。具体的なアドバイスをするために、もう少し詳しく教えていただけますか？\n\n例えば：\n- どのプロジェクトについてですか？\n- どのような課題がありますか？\n- 期限や優先度に関する質問ですか？',
    'ご質問ありがとうございます。\n\nプロジェクト管理に関する以下の相談に対応できます：\n\n- タスクの優先順位付け\n- 作業見積りの助言\n- リスクの特定\n- 効率的な作業の進め方\n\nどのトピックについて詳しく知りたいですか？',
  ],
};

function classifyMessage(content: string): string {
  const lower = content.toLowerCase();
  if (/こんにちは|おはよう|はじめまして|よろしく/.test(lower)) return 'greeting';
  if (/優先|順位|priority|重要|緊急|急ぎ/.test(lower)) return 'priority';
  if (/進捗|進行|状況|ステータス|progress/.test(lower)) return 'progress';
  if (/ヘルプ|help|使い方|できること|機能/.test(lower)) return 'help';
  if (/見積|工数|時間|どれくらい|estimate/.test(lower)) return 'estimate';
  return 'default';
}

export async function getAIChatResponse(userMessage: string, _context?: { projects?: Project[]; tasks?: Task[] }): Promise<string> {
  await delay(800 + Math.random() * 1200);
  const category = classifyMessage(userMessage);
  const responses = chatResponses[category];
  return responses[Math.floor(Math.random() * responses.length)];
}
