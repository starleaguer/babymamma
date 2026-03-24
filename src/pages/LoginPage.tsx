import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';

const LoginPage: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showEmailLogin, setShowEmailLogin] = useState(false);
  const navigate = useNavigate();

  const handleSocialLogin = async () => {
    try {
      setLoading(true);
      setError(null);
      const { error: authError } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: window.location.origin
        }
      });
      if (authError) throw authError;
    } catch (err) {
      const errorObj = err as Error;
      setError(`Google 로그인 중 오류가 발생했습니다: ${errorObj.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const { error: loginError } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (loginError) throw loginError;
      navigate('/admin');
    } catch (err) {
      const errorObj = err as Error;
      setError(errorObj.message || '로그인에 실패했습니다.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ 
      padding: 'var(--space-8) var(--space-6)', 
      maxWidth: '480px', 
      width: '90%',
      margin: '40px auto', 
      background: 'var(--color-surface)',
      border: '1px solid var(--color-border)', 
      borderRadius: 'var(--radius-xl)', 
      textAlign: 'center',
      boxShadow: 'var(--shadow-lg)'
    }}>
      <h1 style={{ color: 'var(--color-primary)', marginBottom: 'var(--space-2)', fontSize: 'var(--font-size-xl)' }}>베이비밀 가이드</h1>
      <p style={{ color: 'var(--color-text-muted)', marginBottom: 'var(--space-8)', fontSize: 'var(--font-size-sm)' }}>우리 아이를 위한 건강한 레시피 시작하기</p>
      
      {error && (
        <div style={{ 
          padding: 'var(--space-2)', 
          marginBottom: 'var(--space-4)', 
          background: 'var(--color-primary-soft)', 
          color: 'var(--color-primary)', 
          borderRadius: 'var(--radius-md)',
          fontSize: 'var(--font-size-sm)',
          border: '1px solid var(--color-primary)'
        }}>
          {error}
        </div>
      )}

      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)', marginBottom: 'var(--space-6)' }}>
        <button 
          onClick={handleSocialLogin}
          disabled={loading}
          style={{ 
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 'var(--space-3)',
            padding: 'var(--space-4)', borderRadius: 'var(--radius-md)', border: '1px solid #E1E2E6',
            background: 'white', color: '#333', fontWeight: 'bold', cursor: 'pointer',
            transition: 'all 0.2s ease',
            fontSize: 'var(--font-size-base)'
          }}
          onMouseOver={(e) => e.currentTarget.style.background = '#f8f9fa'}
          onMouseOut={(e) => e.currentTarget.style.background = 'white'}
        >
          <img src="https://www.gstatic.com/images/branding/product/1x/googleg_48dp.png" alt="Google" style={{ width: '22px' }} />
          Google로 시작하기
        </button>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-4)', margin: 'var(--space-6) 0', color: 'var(--color-border-hover)' }}>
        <hr style={{ flex: 1, border: 'none', borderTop: '1px solid var(--color-border)' }} />
        <span style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-muted)' }}>또는</span>
        <hr style={{ flex: 1, border: 'none', borderTop: '1px solid var(--color-border)' }} />
      </div>

      {!showEmailLogin ? (
        <button 
          onClick={() => setShowEmailLogin(true)}
          style={{ background: 'none', border: 'none', color: 'var(--color-primary)', fontWeight: 'bold', cursor: 'pointer', fontSize: 'var(--font-size-sm)' }}
        >
          이메일로 로그인하기
        </button>
      ) : (
        <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
          <input 
            type="email" 
            placeholder="이메일" 
            value={email} 
            onChange={(e) => setEmail(e.target.value)} 
            required 
            style={{ 
              padding: 'var(--space-4)', 
              borderRadius: 'var(--radius-md)', 
              border: '1px solid var(--color-border)',
              fontSize: 'var(--font-size-base)',
              outline: 'none',
              transition: 'border-color 0.2s'
            }}
            onFocus={(e) => e.target.style.borderColor = 'var(--color-primary)'}
            onBlur={(e) => e.target.style.borderColor = 'var(--color-border)'}
          />
          <input 
            type="password" 
            placeholder="비밀번호" 
            value={password} 
            onChange={(e) => setPassword(e.target.value)} 
            required 
            style={{ 
              padding: 'var(--space-4)', 
              borderRadius: 'var(--radius-md)', 
              border: '1px solid var(--color-border)',
              fontSize: 'var(--font-size-base)',
              outline: 'none',
              transition: 'border-color 0.2s'
            }}
            onFocus={(e) => e.target.style.borderColor = 'var(--color-primary)'}
            onBlur={(e) => e.target.style.borderColor = 'var(--color-border)'}
          />
          <button 
            type="submit" 
            disabled={loading} 
            style={{ 
              padding: 'var(--space-4)', 
              background: 'var(--color-primary)', 
              color: 'white', 
              border: 'none', 
              cursor: loading ? 'not-allowed' : 'pointer', 
              borderRadius: 'var(--radius-md)',
              fontWeight: 'bold',
              fontSize: 'var(--font-size-base)',
              boxShadow: '0 4px 12px rgba(232, 100, 100, 0.2)',
              transition: 'opacity 0.2s ease',
              marginTop: 'var(--space-2)'
            }}
          >
            {loading ? '처리 중...' : '로그인'}
          </button>
          <button 
            type="button"
            onClick={() => setShowEmailLogin(false)}
            style={{ background: 'none', border: 'none', color: 'var(--color-text-muted)', fontSize: 'var(--font-size-sm)', cursor: 'pointer', marginTop: 'var(--space-2)' }}
          >
            뒤로가기
          </button>
        </form>
      )}
    </div>
  );
};

export default LoginPage;
