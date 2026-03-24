import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import type { Session } from '@supabase/supabase-js';
import CategoryTab from '../components/CategoryTab';
import IngredientChip from '../components/IngredientChip';
import RecipeCard from '../components/RecipeCard';
import type { Recipe } from '../types';

const MASTER_INGREDIENTS = ['닭고기', '소고기', '당근', '양파', '감자', '브로콜리', '고구마', '단호박', '사과', '바나나'];

interface HomePageProps {
  session: Session | null;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
}

const HomePage: React.FC<HomePageProps> = ({ session, theme, onToggleTheme }) => {
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [activeCategory, setActiveCategory] = useState<'baby' | 'toddler' | 'convenience'>('baby');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedIngredients, setSelectedIngredients] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [recommendedRecipes, setRecommendedRecipes] = useState<Recipe[]>([]);

  const fetchRecipes = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const { data, error: fetchError } = await supabase
        .from('recipes')
        .select('*')
        .order('created_at', { ascending: false });

      if (fetchError) throw fetchError;
      setRecipes((data as Recipe[]) || []);
    } catch (err) {
      const errorObj = err as Error;
      console.error('Error fetching recipes:', errorObj);
      setError('레시피를 불러오는 중 문제가 발생했습니다.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchRecipes();
  }, [fetchRecipes]);

  useEffect(() => {
    if (recipes.length > 0) {
      const categoryRecipes = recipes.filter(r => r.category === activeCategory);
      if (categoryRecipes.length > 0) {
        const shuffled = [...categoryRecipes].sort(() => 0.5 - Math.random());
        setRecommendedRecipes(shuffled.slice(0, 3));
      } else {
        setRecommendedRecipes([]);
      }
    }
  }, [recipes, activeCategory]);

  const toggleIngredient = (ingredient: string) => {
    setSelectedIngredients(prev =>
      prev.includes(ingredient)
        ? prev.filter(i => i !== ingredient)
        : [...prev, ingredient]
    );
  };

  const filteredRecipes = recipes.filter(recipe => {
    const matchesCategory = recipe.category === activeCategory;
    const matchesSearch = recipe.title.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesIngredients = selectedIngredients.length === 0 ||
      selectedIngredients.some(selected => recipe.ingredients.includes(selected));
    return matchesCategory && matchesSearch && matchesIngredients;
  });

  return (
    <div style={{ minHeight: '100vh', background: 'var(--color-background)', fontFamily: 'var(--font-sans)' }} className="mobile-padding-x">
      {/* Header */}
      <header style={{
        padding: 'var(--space-6) var(--space-8)',
        background: 'var(--color-surface)',
        boxShadow: 'var(--shadow-sm)',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        position: 'sticky',
        top: 0,
        zIndex: 100,
        flexWrap: 'wrap',
        gap: 'var(--space-4)'
      }}>
        <h1 style={{ margin: 0, fontSize: 'var(--font-size-xl)', color: 'var(--color-primary)', fontWeight: 'bold' }}>👶 베이비밀 가이드</h1>
        {session ? (
          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
            <span style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-muted)' }}>
              {session.user.email?.split('@')[0]}님
            </span>
            <button
              onClick={() => supabase.auth.signOut()}
              style={{
                background: 'none', border: '1px solid var(--color-border)',
                padding: 'var(--space-1) var(--space-3)', borderRadius: 'var(--radius-md)',
                fontSize: 'var(--font-size-xs)', color: 'var(--color-text-muted)', cursor: 'pointer'
              }}
            >
              로그아웃
            </button>
          </div>
        ) : (
          <Link to="/login" style={{ fontSize: 'var(--font-size-sm)', color: 'var(--color-text-muted)', textDecoration: 'none', fontWeight: '600' }}>로그인</Link>
        )}
        {session?.user.email === 'admin@example.com' && (
          <Link to="/admin" style={{ fontSize: 'var(--font-size-sm)', color: 'var(--color-text-muted)', textDecoration: 'none' }}>Admin</Link>
        )}
        <div style={{ display: 'flex', gap: 'var(--space-4)', alignItems: 'center', flexWrap: 'wrap' }}>
          <Link to="/upload" style={{
            fontSize: 'var(--font-size-sm)',
            color: 'var(--color-primary)',
            textDecoration: 'none',
            fontWeight: 'bold',
            padding: 'var(--space-2) var(--space-4)',
            borderRadius: 'var(--radius-full)',
            border: '1px solid var(--color-primary)',
            background: 'var(--color-primary-soft)'
          }}>
            나의 레시피 등록 ✨
          </Link>
          <button
            onClick={onToggleTheme}
            className="glass"
            style={{
              border: '1px solid var(--color-border)',
              borderRadius: 'var(--radius-full)',
              padding: 'var(--space-2) var(--space-4)',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: 'var(--space-2)',
              fontSize: 'var(--font-size-sm)',
              fontWeight: '600',
              color: 'var(--color-text)',
              boxShadow: 'var(--shadow-sm)',
              transition: 'all 0.2s ease',
            }}
            onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-1px)'}
            onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}
          >
            <span style={{ fontSize: '1.2rem' }}>{theme === 'light' ? '🌙' : '☀️'}</span>
            <span style={{ display: 'inline-block' }}>{theme === 'light' ? '다크모드' : '라이트모드'}</span>
          </button>
        </div>
      </header>

      <main style={{ maxWidth: '1000px', margin: '0 auto', padding: 'var(--space-4) var(--space-6) var(--space-8)' }}>
        {/* Today's Recommendation Carousel */}
        {recommendedRecipes.length > 0 && !searchTerm && selectedIngredients.length === 0 && (
          <div style={{ marginBottom: 'var(--space-10)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)', marginBottom: 'var(--space-4)' }}>
              <span style={{ fontSize: '1.4rem' }}>✨</span>
              <h2 style={{ fontSize: 'var(--font-size-lg)', color: 'var(--color-primary)', margin: 0, fontWeight: 'bold' }}>오늘의 추천 메뉴</h2>
            </div>
            <div style={{
              display: 'flex',
              overflowX: 'auto',
              gap: 'var(--space-4)',
              paddingBottom: 'var(--space-2)',
              scrollSnapType: 'x mandatory',
              scrollbarWidth: 'none',
              msOverflowStyle: 'none'
            }}>
              {recommendedRecipes.map(recipe => (
                <div key={recipe.id} style={{
                  minWidth: '280px',
                  width: '85%',
                  maxWidth: '320px',
                  scrollSnapAlign: 'start',
                  borderRadius: 'var(--radius-xl)',
                  overflow: 'hidden',
                  position: 'relative',
                  flexShrink: 0,
                  boxShadow: 'var(--shadow-md)',
                  aspectRatio: '16/9',
                  border: '1px solid rgba(255, 255, 255, 0.1)'
                }}>
                  {recipe.image_url ? (
                    <img src={recipe.image_url} alt={recipe.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  ) : (
                    <div style={{ width: '100%', height: '100%', background: 'var(--color-border)' }} />
                  )}
                  <div style={{
                    position: 'absolute',
                    inset: 0,
                    background: 'linear-gradient(to top, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0.4) 40%, rgba(0,0,0,0) 100%)',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'flex-end',
                    padding: 'var(--space-5)'
                  }}>
                    <h3 style={{ color: 'white', margin: '0 0 var(--space-2) 0', fontSize: 'var(--font-size-lg)', textShadow: '0 2px 4px rgba(0,0,0,0.5)', display: '-webkit-box', WebkitLineClamp: 1, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{recipe.title}</h3>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ color: '#E5E7EB', fontSize: 'var(--font-size-xs)', fontWeight: '500' }}>⏱️ {recipe.time}분 &middot; 🍼 {recipe.min_age || 0}개월+</span>
                      <Link to={`/recipe/${recipe.id}`} style={{
                        padding: 'var(--space-2) var(--space-4)',
                        background: 'var(--color-primary)',
                        color: 'white',
                        textDecoration: 'none',
                        borderRadius: 'var(--radius-full)',
                        fontSize: 'var(--font-size-xs)',
                        fontWeight: 'bold',
                        boxShadow: '0 4px 12px rgba(255, 107, 107, 0.4)',
                        backdropFilter: 'blur(4px)'
                      }}>바로가기</Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Category Switcher */}
        <CategoryTab activeCategory={activeCategory} onChange={setActiveCategory} />

        {/* Search Bar */}
        <div style={{ marginBottom: 'var(--space-8)', position: 'relative', width: '100%' }}>
          <input
            type="text"
            placeholder="레시피를 검색해보세요"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="glass"
            style={{
              width: '100%',
              padding: 'var(--space-4) var(--space-6)',
              paddingLeft: 'var(--space-12)',
              borderRadius: 'var(--radius-lg)',
              border: '1px solid rgba(255, 255, 255, 0.4)',
              fontSize: 'var(--font-size-base)',
              boxShadow: 'var(--shadow-md)',
              outline: 'none',
              transition: 'all 0.4s cubic-bezier(0.165, 0.84, 0.44, 1)',
              color: 'var(--color-text)',
              letterSpacing: '-0.02em'
            }}
          />
          <span style={{
            position: 'absolute',
            left: 'var(--space-4)',
            top: '50%',
            transform: 'translateY(-50%)',
            fontSize: '1.2rem',
            opacity: 0.4,
            pointerEvents: 'none'
          }}>🔍</span>
        </div>

        {/* Ingredient Filter */}
        <div style={{ marginBottom: 'var(--space-8)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-4)' }}>
            <h3 style={{ fontSize: 'var(--font-size-base)', color: 'var(--color-text)', margin: 0 }}>재료로 찾기</h3>
            {selectedIngredients.length > 0 && (
              <button onClick={() => setSelectedIngredients([])} style={{ background: 'none', border: 'none', color: 'var(--color-text-muted)', cursor: 'pointer', fontSize: 'var(--font-size-xs)' }}>전체 해제</button>
            )}
          </div>
          <div style={{
            display: 'flex',
            overflowX: 'auto',
            paddingBottom: 'var(--space-2)',
            gap: 'var(--space-2)',
            scrollbarWidth: 'none',
            msOverflowStyle: 'none'
          }}>
            {MASTER_INGREDIENTS.map(ing => (
              <IngredientChip
                key={ing}
                label={ing}
                selected={selectedIngredients.includes(ing)}
                onClick={() => toggleIngredient(ing)}
              />
            ))}
          </div>
        </div>

        {/* Recipe Grid Header */}
        <div style={{ marginBottom: 'var(--space-6)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h2 style={{ fontSize: 'var(--font-size-lg)', color: 'var(--color-text)', margin: 0 }}>
            {activeCategory === 'baby' ? '이유식' : activeCategory === 'toddler' ? '유아식' : '편의점'} 레시피 ({filteredRecipes.length})
          </h2>
          {(selectedIngredients.length > 0 || searchTerm) && (
            <button
              onClick={() => { setSelectedIngredients([]); setSearchTerm(''); }}
              style={{ background: 'none', border: 'none', color: 'var(--color-primary)', cursor: 'pointer', fontSize: 'var(--font-size-sm)', fontWeight: 'bold' }}
            >
              필터 초기화
            </button>
          )}
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: 'var(--space-8)', color: 'var(--color-text-muted)' }}>
            <div className="spinner" style={{ margin: '0 auto var(--space-4)', width: '40px', height: '40px', border: '4px solid var(--color-primary-soft)', borderTop: '4px solid var(--color-primary)', borderRadius: '50%', animation: 'spin 1s linear infinite' }}></div>
            레시피를 불러오는 중...
          </div>
        ) : error ? (
          <div style={{ textAlign: 'center', padding: 'var(--space-8)', color: 'var(--color-error)', background: 'white', borderRadius: 'var(--radius-lg)', border: '1px solid var(--color-error)' }}>
            <p>{error}</p>
            <button onClick={fetchRecipes} style={{ marginTop: 'var(--space-4)', padding: 'var(--space-2) var(--space-4)', background: 'var(--color-primary)', color: 'white', border: 'none', borderRadius: 'var(--radius-md)', cursor: 'pointer' }}>다시 시도</button>
          </div>
        ) : filteredRecipes.length > 0 ? (
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
            gap: 'var(--space-6)'
          }}>
            {filteredRecipes.map(recipe => (
              <RecipeCard
                key={recipe.id}
                id={recipe.id}
                title={recipe.title}
                category={recipe.category}
                ingredients={recipe.ingredients}
                imageUrl={recipe.image_url}
                time={recipe.time}
                difficulty={recipe.difficulty}
                likes={recipe.likes || 0}
                min_age={recipe.min_age || 0}
                session={session}
                author_id={recipe.author_id}
              />
            ))}
          </div>
        ) : (
          <div style={{
            textAlign: 'center',
            padding: 'var(--space-8)',
            background: 'var(--color-surface)',
            borderRadius: 'var(--radius-xl)',
            border: '5px dashed var(--color-border)',
            color: 'var(--color-text-muted)'
          }}>
            <p style={{ fontSize: 'var(--font-size-lg)', marginBottom: 'var(--space-2)' }}>🔍 검색 결과가 없습니다.</p>
            <p style={{ fontSize: 'var(--font-size-sm)' }}>다른 재료를 선택해보세요!</p>
          </div>
        )}
      </main>

      <footer style={{ textAlign: 'center', padding: 'var(--space-8)', color: 'var(--color-text-muted)', fontSize: 'var(--font-size-xs)' }}>
        &copy; 2026 베이비밀 가이드. All rights reserved.
      </footer>

      <style>{`
        @keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }
      `}</style>
    </div>
  );
};

export default HomePage;
