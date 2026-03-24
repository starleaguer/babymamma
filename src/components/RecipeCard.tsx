import React from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import type { Session } from '@supabase/supabase-js';

interface RecipeCardProps {
  id: string;
  title: string;
  category: 'baby' | 'toddler' | 'convenience';
  ingredients: string[];
  imageUrl: string;
  time: number;
  difficulty: string;
  likes: number;
  min_age: number;
  session: Session | null;
  author_id?: string;
}

const RecipeCard: React.FC<RecipeCardProps> = ({ id, title, category, ingredients, imageUrl, time, difficulty, likes, min_age, session, author_id }) => {
  const navigate = useNavigate();
  const [currentLikes, setCurrentLikes] = React.useState(likes);
  const [liking, setLiking] = React.useState(false);

  const handleLike = async (e: React.MouseEvent) => {
    e.stopPropagation(); // Prevents navigating to detail page
    if (liking) return;

    if (!session) {
      alert('좋아요를 누르려면 로그인이 필요합니다! 😊');
      navigate('/login');
      return;
    }

    try {
      setLiking(true);
      const { error } = await supabase.rpc('increment_likes', { p_recipe_id: id });
      if (error) throw error;
      setCurrentLikes(prev => prev + 1);
    } catch (err) {
      const errorObj = err as any;
      console.error('Error liking:', errorObj);
      alert(`좋아요 처리 중 오류가 발생했습니다: ${errorObj.message || errorObj.error_description || '알 수 없는 오류'}`);
    } finally {
      setLiking(false);
    }
  };

  const formatDifficulty = (diff: string) => {
    const map: Record<string, string> = {
      'Easy': '쉬움',
      'Medium': '보통',
      'Hard': '어려움',
      '쉬움': '쉬움',
      '보통': '보통',
      '어려움': '어려움'
    };
    return map[diff] || diff;
  };

  return (
    <div
      onClick={() => navigate(`/recipe/${id}`)}
      className="glass animate-fade-in"
      style={{
        borderRadius: 'var(--radius-xl)',
        overflow: 'hidden',
        boxShadow: 'var(--shadow-md)',
        transition: 'all 0.4s cubic-bezier(0.165, 0.84, 0.44, 1)',
        cursor: 'pointer',
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        border: '1px solid var(--color-border)'
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.transform = 'translateY(-8px) scale(1.02)';
        e.currentTarget.style.boxShadow = 'var(--shadow-lg)';
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = 'translateY(0) scale(1)';
        e.currentTarget.style.boxShadow = 'var(--shadow-md)';
      }}
    >
      <div style={{ width: '100%', height: '180px', background: '#f0f0f0', overflow: 'hidden' }}>
        {imageUrl ? (
          <img src={imageUrl} alt={title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
        ) : (
          <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#ccc' }}>
            이미지 없음
          </div>
        )}
      </div>
      <div style={{ padding: 'var(--space-6)', flexGrow: 1, display: 'flex', flexDirection: 'column' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-2)', marginBottom: 'var(--space-6)' }}>
          {author_id && (
            <span style={{
              fontSize: 'var(--font-size-xs)', padding: 'var(--space-1) var(--space-4)', borderRadius: 'var(--radius-md)',
              background: '#F3E8FF', color: '#9333EA', fontWeight: '700', border: '1px solid #A855F7', whiteSpace: 'nowrap'
            }}>
              👨‍🍳 유저 레시피
            </span>
          )}
          <span style={{
            fontSize: 'var(--font-size-xs)', padding: 'var(--space-1) var(--space-4)', borderRadius: 'var(--radius-md)',
            background: category === 'baby' ? '#FEE2E2' : category === 'toddler' ? '#DBEAFE' : '#DCFCE7',
            color: category === 'baby' ? '#DC2626' : category === 'toddler' ? '#2563EB' : '#16A34A',
            fontWeight: '700', border: category === 'baby' ? '1px solid #F87171' : category === 'toddler' ? '1px solid #60A5FA' : '1px solid #4ADE80',
            whiteSpace: 'nowrap'
          }}>
            {category === 'baby' ? '이유식' : category === 'toddler' ? '유아식' : '편의점'}
          </span>
          <span style={{
            fontSize: 'var(--font-size-xs)', padding: 'var(--space-1) var(--space-4)', borderRadius: 'var(--radius-md)',
            background: '#FEF3C7', color: '#D97706', fontWeight: '700', border: '1px solid #F59E0B', whiteSpace: 'nowrap'
          }}>
            🍼 {min_age || 0}개월+
          </span>
          <span style={{
            fontSize: 'var(--font-size-xs)', padding: 'var(--space-1) var(--space-4)', borderRadius: 'var(--radius-md)',
            background: '#ECFEFF', color: '#0891B2', fontWeight: '700', border: '1px solid #06B6D4', whiteSpace: 'nowrap'
          }}>
            🕒 {time}분
          </span>
          <span style={{
            fontSize: 'var(--font-size-xs)', padding: 'var(--space-1) var(--space-4)', borderRadius: 'var(--radius-md)',
            background: '#EEF2FF', color: '#4F46E5', fontWeight: '700', border: '1px solid #6366F1', whiteSpace: 'nowrap'
          }}>
            ⭐️ {formatDifficulty(difficulty)}
          </span>
          <div
            onClick={handleLike}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 'var(--space-2)',
              cursor: liking ? 'not-allowed' : 'pointer',
              padding: '4px 8px',
              borderRadius: 'var(--radius-md)',
              transition: 'background 0.2s',
              color: '#E86464'
            }}
            onMouseEnter={(e) => e.currentTarget.style.background = 'var(--color-primary-soft)'}
            onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
          >
            <span style={{ fontSize: 'var(--font-size-sm)', fontWeight: '700', display: 'flex', alignItems: 'center', gap: 'var(--space-1)' }}>
              ❤️ {currentLikes}
            </span>
          </div>
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-2)', marginBottom: 'var(--space-6)' }}>
          {ingredients.slice(0, 4).map(ing => (
            <span key={ing} style={{
              fontSize: 'var(--font-size-xs)',
              color: 'var(--color-text-muted)',
              background: 'var(--color-surface)',
              padding: '2px 10px',
              borderRadius: 'var(--radius-sm)',
              border: '1px solid var(--color-border)',
              display: 'flex',
              alignItems: 'center',
              letterSpacing: '-0.02em'
            }}>
              {ing}
            </span>
          ))}
          {ingredients.length > 4 && <span style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-muted)', alignSelf: 'center' }}>+</span>}
        </div>
        <div style={{ marginTop: 'auto', display: 'flex', flexDirection: 'column', gap: 'var(--space-4)', borderTop: '1px solid var(--color-border)', paddingTop: 'var(--space-4)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h3 style={{ margin: 0, fontSize: '1.125rem', fontWeight: '800', color: 'var(--color-text)', lineHeight: 1.3, letterSpacing: '-0.02em' }}>{title}</h3>
            <span style={{ fontSize: 'var(--font-size-sm)', color: 'var(--color-primary)', fontWeight: '700', letterSpacing: '-0.01em' }}>레시피 확인 →</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RecipeCard;
