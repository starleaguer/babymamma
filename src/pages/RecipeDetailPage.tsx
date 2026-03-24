import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import type { Recipe } from '../types';
import type { Session } from '@supabase/supabase-js';

interface RecipeDetailPageProps {
  session: Session | null;
}

const RecipeDetailPage: React.FC<RecipeDetailPageProps> = ({ session }) => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [recipe, setRecipe] = useState<Recipe | null>(null);
  const [loading, setLoading] = useState(true);
  const [liking, setLiking] = useState(false);
  const [hasLiked, setHasLiked] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchRecipe = useCallback(async () => {
    if (!id) return;
    try {
      setLoading(true);
      setError(null);
      const { data, error: fetchError } = await supabase
        .from('recipes')
        .select('*')
        .eq('id', id)
        .single();

      if (fetchError) throw fetchError;
      setRecipe(data as Recipe);
    } catch (err) {
      const errorObj = err as Error;
      console.error('Error fetching recipe:', errorObj);
      setError('레시피를 불러오는 중 문제가 발생했습니다.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  const checkLikeStatus = useCallback(async () => {
    if (!id || !session) return;
    try {
      const { data, error: checkError } = await supabase
        .from('recipe_likes')
        .select('*')
        .eq('user_id', session.user.id)
        .eq('recipe_id', id)
        .maybeSingle();

      if (!checkError && data) {
        setHasLiked(true);
      }
    } catch (err) {
      console.error('Error checking like status:', err);
    }
  }, [id, session]);

  const handleLike = async (e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    if (!id || !recipe || liking) return;

    if (!session) {
      alert('좋아요를 누르려면 로그인이 필요합니다! 😊');
      navigate('/login');
      return;
    }

    try {
      setLiking(true);
      const { error: likeError } = await supabase.rpc('increment_likes', { p_recipe_id: id });
      if (likeError) throw likeError;

      setHasLiked(true);
      setRecipe(prev => prev ? { ...prev, likes: (prev.likes || 0) + 1 } : null);
    } catch (err) {
      const errorObj = err as any;
      console.error('Error liking recipe:', errorObj);
      alert(`좋아요 처리 중 오류가 발생했습니다: ${errorObj.message || errorObj.error_description || '알 수 없는 오류'}`);
    } finally {
      setLiking(false);
    }
  };

  useEffect(() => {
    fetchRecipe();
    if (session) checkLikeStatus();
  }, [fetchRecipe, checkLikeStatus, session]);

  if (loading) return <div style={{ textAlign: 'center', padding: 'var(--space-8)', color: 'var(--color-text-muted)' }}>로딩 중...</div>;
  if (error || !recipe) return (
    <div style={{ textAlign: 'center', padding: 'var(--space-8)' }}>
      <p style={{ color: 'var(--color-error)' }}>{error || '레시피를 찾을 수 없습니다.'}</p>
      <Link to="/" style={{ color: 'var(--color-primary)' }}>홈으로 돌아가기</Link>
    </div>
  );

  const formatDifficulty = (diff: string) => {
    const map: Record<string, string> = {
      'Easy': '쉬움', 'Medium': '보통', 'Hard': '어려움',
      '쉬움': '쉬움', '보통': '보통', '어려움': '어려움'
    };
    return map[diff] || diff;
  };

  return (
    <div style={{ minHeight: '100vh', background: 'var(--color-background)', fontFamily: 'var(--font-sans)', color: 'var(--color-text)' }}>
      <header style={{
        padding: 'var(--space-6) var(--space-8)',
        background: 'var(--color-surface)',
        boxShadow: 'var(--shadow-sm)',
        display: 'flex',
        alignItems: 'center',
        position: 'sticky',
        top: 0,
        zIndex: 100,
        borderBottom: '1px solid var(--color-border)'
      }}>
        <button
          onClick={() => navigate(-1)}
          style={{
            background: 'none',
            border: 'none',
            fontSize: 'var(--font-size-lg)',
            cursor: 'pointer',
            marginRight: 'var(--space-4)',
            color: 'var(--color-text)'
          }}
        >
          ←
        </button>
        <h1 style={{ margin: 0, fontSize: 'var(--font-size-lg)', color: 'var(--color-text)' }}>{recipe.title}</h1>
      </header>

      <main style={{ maxWidth: '1100px', margin: '0 auto', padding: 'var(--space-10) var(--space-8)', gap: 'var(--space-10)', display: 'grid', gridTemplateColumns: 'minmax(300px, 400px) 1fr' }} className="mobile-grid-1 mobile-padding-x">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
          <div style={{
            background: 'var(--color-surface)',
            borderRadius: 'var(--radius-xl)',
            overflow: 'hidden',
            boxShadow: 'var(--shadow-lg)',
            border: '1px solid var(--color-border)'
          }}>
            <div style={{ width: '100%', minHeight: '300px', background: 'var(--color-border)' }}>
              {recipe.image_url ? (
                <img src={recipe.image_url} alt={recipe.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              ) : (
                <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#ccc' }}>이미지 없음</div>
              )}
            </div>
          </div>

          <div style={{ background: 'var(--color-surface)', padding: 'var(--space-6)', borderRadius: 'var(--radius-xl)', boxShadow: 'var(--shadow-md)', border: '1px solid var(--color-border)' }}>
            <h2 style={{ fontSize: 'var(--font-size-lg)', marginBottom: 'var(--space-3)', color: 'var(--color-text)', marginTop: 0 }}>레시피 설명</h2>
            <p style={{ color: 'var(--color-text)', lineHeight: '1.6', fontSize: 'var(--font-size-base)', margin: 0 }}>{recipe.description}</p>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 'var(--space-4)' }}>
            <div style={{ display: 'flex', gap: 'var(--space-2)', flexWrap: 'wrap' }}>
              {recipe.author_id && (
                <span style={{
                  fontSize: 'var(--font-size-xs)', padding: 'var(--space-1) var(--space-4)', borderRadius: 'var(--radius-md)',
                  background: '#F3E8FF', color: '#9333EA', fontWeight: '700', border: '1px solid #A855F7', whiteSpace: 'nowrap'
                }}>
                  👨‍🍳 유저 레시피
                </span>
              )}
              <span style={{
                fontSize: 'var(--font-size-xs)', padding: 'var(--space-1) var(--space-4)', borderRadius: 'var(--radius-md)',
                background: recipe.category === 'baby' ? '#FEE2E2' : recipe.category === 'toddler' ? '#DBEAFE' : '#DCFCE7',
                color: recipe.category === 'baby' ? '#DC2626' : recipe.category === 'toddler' ? '#2563EB' : '#16A34A',
                fontWeight: '700', border: recipe.category === 'baby' ? '1px solid #F87171' : recipe.category === 'toddler' ? '1px solid #60A5FA' : '1px solid #4ADE80',
                whiteSpace: 'nowrap'
              }}>
                {recipe.category === 'baby' ? '이유식' : recipe.category === 'toddler' ? '유아식' : '편의점'}
              </span>
              <span style={{
                fontSize: 'var(--font-size-xs)', padding: 'var(--space-1) var(--space-4)', borderRadius: 'var(--radius-md)',
                background: '#FEF3C7', color: '#D97706', fontWeight: '700', border: '1px solid #F59E0B', whiteSpace: 'nowrap'
              }}>
                🍼 {recipe.min_age || 0}개월+
              </span>
              <span style={{
                fontSize: 'var(--font-size-xs)', padding: 'var(--space-1) var(--space-4)', borderRadius: 'var(--radius-md)',
                background: '#ECFEFF', color: '#0891B2', fontWeight: '700', border: '1px solid #06B6D4', whiteSpace: 'nowrap'
              }}>
                🕒 {recipe.time}분
              </span>
              <span style={{
                fontSize: 'var(--font-size-xs)', padding: 'var(--space-1) var(--space-4)', borderRadius: 'var(--radius-md)',
                background: '#EEF2FF', color: '#4F46E5', fontWeight: '700', border: '1px solid #6366F1', whiteSpace: 'nowrap'
              }}>
                ⭐️ {formatDifficulty(recipe.difficulty)}
              </span>
            </div>

            <div style={{ display: 'flex', gap: 'var(--space-2)', alignItems: 'center' }}>
              {session?.user?.id === recipe.author_id && (
                <button
                  onClick={() => navigate(`/upload?edit=${recipe.id}`)}
                  style={{
                    display: 'flex', alignItems: 'center', gap: 'var(--space-2)',
                    padding: 'var(--space-2) var(--space-4)',
                    borderRadius: 'var(--radius-full)',
                    background: 'var(--color-surface)',
                    border: '1px solid var(--color-border)',
                    color: 'var(--color-text)',
                    cursor: 'pointer',
                    fontWeight: 'bold',
                    fontSize: 'var(--font-size-sm)',
                    boxShadow: 'var(--shadow-sm)',
                  }}
                >
                  ✏️ 수정
                </button>
              )}
              <button
                onClick={handleLike}
                disabled={liking || hasLiked}
              style={{
                display: 'flex', alignItems: 'center', gap: 'var(--space-2)',
                padding: 'var(--space-2) var(--space-6)',
                borderRadius: 'var(--radius-full)',
                background: hasLiked ? 'var(--color-primary)' : 'var(--color-surface)',
                border: '1px solid var(--color-primary)',
                color: hasLiked ? 'white' : 'var(--color-primary)',
                fontWeight: 'bold',
                cursor: (liking || hasLiked) ? 'default' : 'pointer',
                transition: 'all 0.2s ease',
                boxShadow: 'var(--shadow-sm)'
              }}
            >
              <span style={{ fontSize: '1.2rem' }}>{hasLiked ? '❤️' : '🤍'}</span>
              <span>{recipe.likes || 0}</span>
            </button>
          </div>
        </div>

          {/* Badges removed from here and moved to top */}

          <div>
            <h2 style={{ fontSize: 'var(--font-size-xl)', marginBottom: 'var(--space-4)', color: 'var(--color-text)' }}>필요한 재료</h2>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-3)' }}>
              {recipe.ingredients.map(ing => (
                <span key={ing} style={{
                  padding: 'var(--space-2) var(--space-6)',
                  background: 'var(--color-surface)',
                  borderRadius: 'var(--radius-lg)',
                  fontSize: 'var(--font-size-base)',
                  border: '1px solid var(--color-border)',
                  color: 'var(--color-text)',
                  boxShadow: 'var(--shadow-sm)'
                }}>
                  {ing}
                </span>
              ))}
            </div>
          </div>

          <div>
            <h2 style={{ fontSize: 'var(--font-size-xl)', marginBottom: 'var(--space-4)', color: 'var(--color-text)' }}>조리 방법</h2>
            <div style={{
              background: 'var(--color-surface)',
              padding: 'var(--space-8)',
              borderRadius: 'var(--radius-xl)',
              lineHeight: '2',
              whiteSpace: 'pre-wrap',
              fontSize: '1.15rem',
              color: 'var(--color-text)',
              border: '1px solid var(--color-border)',
              boxShadow: 'var(--shadow-md)'
            }}>
              {recipe.instructions}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default RecipeDetailPage;
