import { useState, useEffect, useRef } from 'react';
import { useRouter } from '../router/Router';
import { useStore } from '../hooks/useStore';
import { store } from '../store/store';
import { getAIChatResponse } from '../services/aiService';
import { Send, Sparkles, User as UserIcon, Trash2 } from 'lucide-react';
import { Layout } from '../components/layout/Layout';

export function AIChatPage() {
  const { navigate } = useRouter();
  const { currentUser, chatMessages, projects, tasks } = useStore();
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [selectedProjectId, setSelectedProjectId] = useState<string>('');
  
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!currentUser) {
      navigate('/login');
    }
  }, [currentUser, navigate]);

  const displayedMessages = chatMessages.length > 0
    ? chatMessages
    : [
        {
          id: 'welcome',
          role: 'ai' as const,
          content: 'こんにちは！ProjectPilot AIです。プロジェクト管理についてお手伝いします。何でも聞いてください。\n\n例：\n- 「今日の優先順位は？」\n- 「タスクの進捗状況はどうですか？」\n- 「タスクの見積り方法を教えて」',
          timestamp: new Date().toISOString(),
        },
      ];

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [displayedMessages, isTyping]);

  if (!currentUser) return null;

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim() || isTyping) return;

    const userText = inputValue;
    setInputValue('');

    // Add user message to store
    store.addChatMessage({
      role: 'user',
      content: userText,
      projectId: selectedProjectId || undefined,
    });

    setIsTyping(true);

    try {
      // Get active project context if any
      const context = selectedProjectId 
        ? {
            projects: projects.filter(p => p.id === selectedProjectId),
            tasks: tasks.filter(t => t.projectId === selectedProjectId),
          }
        : undefined;

      // Get AI response
      const aiResponseText = await getAIChatResponse(userText, context);

      // Add AI response to store
      store.addChatMessage({
        role: 'ai',
        content: aiResponseText,
        projectId: selectedProjectId || undefined,
      });
    } catch (e) {
      console.error(e);
      store.addChatMessage({
        role: 'ai',
        content: 'すみません、エラーが発生しました。もう一度お試しください。',
        projectId: selectedProjectId || undefined,
      });
    } finally {
      setIsTyping(false);
    }
  };

  const handleClearChat = () => {
    if (confirm('チャット履歴をクリアしますか？')) {
      store.clearChatMessages();
    }
  };

  return (
    <Layout>
      <div className="page-header" style={{ marginBottom: 'var(--space-6)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 className="page-title">AIチャット</h1>
          <p className="page-subtitle">AIアシスタントにプロジェクトの状況を相談・質問できます</p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
          {/* Project selector */}
          <select 
            className="select" 
            style={{ height: '40px', padding: '0 var(--space-4) 0 var(--space-3)' }}
            value={selectedProjectId}
            onChange={(e) => setSelectedProjectId(e.target.value)}
          >
            <option value="">プロジェクト全体のコンテキスト</option>
            {projects.map(p => (
              <option key={p.id} value={p.id}>{p.name}</option>
            ))}
          </select>
          <button className="btn btn--danger btn--icon" onClick={handleClearChat} title="チャット履歴を消去">
            <Trash2 size={18} />
          </button>
        </div>
      </div>

      <div className="glass-card chat-container" style={{ padding: 'var(--space-4) var(--space-6)' }}>
        {/* Messages list */}
        <div className="chat-messages">
          {displayedMessages.map((msg) => {
            const isAI = msg.role === 'ai';
            return (
              <div 
                key={msg.id} 
                className={`chat-message ${isAI ? 'chat-message--ai' : 'chat-message--user'}`}
              >
                <div className="chat-message__avatar">
                  {isAI ? (
                    <Sparkles size={16} color="#fff" />
                  ) : (
                    <UserIcon size={16} />
                  )}
                </div>
                <div>
                  <div className="chat-message__content" style={{ whiteSpace: 'pre-wrap' }}>
                    {msg.content}
                  </div>
                  <div className={`chat-message__time ${!isAI ? 'text-right' : ''}`} style={{ textAlign: !isAI ? 'right' : 'left' }}>
                    {new Date(msg.timestamp).toLocaleTimeString('ja-JP', { hour: '2-digit', minute: '2-digit' })}
                  </div>
                </div>
              </div>
            );
          })}

          {/* Typing Indicator */}
          {isTyping && (
            <div className="chat-message chat-message--ai">
              <div className="chat-message__avatar">
                <Sparkles size={16} color="#fff" />
              </div>
              <div className="chat-typing">
                <span>AIが考え中</span>
                <div className="chat-typing__dots">
                  <div className="chat-typing__dot"></div>
                  <div className="chat-typing__dot"></div>
                  <div className="chat-typing__dot"></div>
                </div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <form onSubmit={handleSendMessage} className="chat-input-area">
          <input
            type="text"
            className="input"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder="メッセージを入力してください..."
            disabled={isTyping}
            required
          />
          <button type="submit" className="btn btn--primary" disabled={isTyping} style={{ height: '48px', width: '48px', padding: 0 }}>
            <Send size={18} />
          </button>
        </form>
      </div>
    </Layout>
  );
}
