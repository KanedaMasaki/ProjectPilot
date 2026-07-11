import { useState } from 'react';
import { useRouter } from '../router/Router';
import { store } from '../store/store';
import { Sparkles, ArrowRight } from 'lucide-react';

export function LoginPage() {
  const { navigate } = useRouter();
  const [email, setEmail] = useState('tanaka@example.com');
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    // Simulate loading
    await new Promise(resolve => setTimeout(resolve, 800));
    store.login(email);
    setIsLoading(false);
    navigate('/');
  };

  return (
    <div className="login-page">
      <div className="login-card glass-card">
        <div className="login-card__logo">
          <Sparkles size={32} color="#fff" />
        </div>
        <h1 className="login-card__title">ProjectPilot AI</h1>
        <p className="login-card__subtitle">
          AIがチームメンバーとしてプロジェクトを管理する
        </p>
        <form className="login-card__form" onSubmit={handleLogin}>
          <div>
            <label className="label">メールアドレス</label>
            <input
              type="email"
              className="input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="your@email.com"
              required
            />
          </div>
          <div>
            <label className="label">パスワード</label>
            <input
              type="password"
              className="input"
              defaultValue="demo1234"
              placeholder="パスワード"
              required
            />
          </div>
          <button
            type="submit"
            className="btn btn--primary login-card__submit"
            disabled={isLoading}
          >
            {isLoading ? '認証中...' : (
              <>
                ログイン
                <ArrowRight size={18} />
              </>
            )}
          </button>
        </form>
        <p className="login-card__footer">
          デモアカウント: tanaka@example.com
        </p>
      </div>
    </div>
  );
}
