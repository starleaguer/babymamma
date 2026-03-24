import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import IngredientChip from '../components/IngredientChip';
import type { Session } from '@supabase/supabase-js';

const MASTER_INGREDIENTS = ['닭고기', '소고기', '당근', '양파', '감자', '브로콜리', '고구마', '단호박', '사과', '바나나'];

interface UserUploadPageProps {
  session: Session | null;
}

const UserUploadPage: React.FC<UserUploadPageProps> = ({ session }) => {
  const navigate = useNavigate();
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<'baby' | 'toddler' | 'convenience'>('baby');
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [customIngredient, setCustomIngredient] = useState('');
  const [instructions, setInstructions] = useState('');
  const [time, setTime] = useState<number | ''>(20);
  const [difficulty, setDifficulty] = useState<'쉬움' | '보통' | '어려움'>('쉬움');
  const [minAge, setMinAge] = useState<number | ''>('');
  const [imageUrl, setImageUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const searchParams = new URLSearchParams(window.location.search);
  const editId = searchParams.get('edit');

  useEffect(() => {
    // If we have finished loading session and it's null
    if (session === null) {
      // Delaying alert to avoid React state warning during render
      const timer = setTimeout(() => {
        alert('레시피를 등록/수정하려면 먼저 로그인해 주세요!');
        navigate('/login');
      }, 0);
      return () => clearTimeout(timer);
    }
  }, [session, navigate]);

  useEffect(() => {
    if (editId) {
      const fetchRecipe = async () => {
        try {
          const { data, error } = await supabase.from('recipes').select('*').eq('id', editId).single();
          if (error) throw error;
          if (data) {
            setTitle(data.title);
            setCategory(data.category);
            setSelectedTags(data.ingredients);
            setInstructions(data.instructions);
            setTime(data.time);
            setDifficulty(data.difficulty);
            setMinAge(data.min_age);
            setImageUrl(data.image_url || '');
          }
        } catch (err) {
          console.error('Error fetching recipe for edit:', err);
          setError('레시피 정보를 불러오는 데 실패했습니다.');
        }
      };
      fetchRecipe();
    }
  }, [editId]);

  const toggleTag = (tag: string) => {
    setSelectedTags(prev => prev.includes(tag) ? prev.filter(t => t !== tag) : [...prev, tag]);
  };

  const handleAddCustomIngredient = () => {
    const trimmed = customIngredient.trim();
    if (trimmed && !selectedTags.includes(trimmed)) {
      setSelectedTags(prev => [...prev, trimmed]);
    }
    setCustomIngredient('');
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0) return;
    try {
      setUploading(true);
      const file = e.target.files[0];
      const fileExt = file.name.split('.').pop();
      const fileName = `${Date.now()}_${Math.random().toString(36).substring(7)}.${fileExt}`;
      const filePath = `recipes/${fileName}`;

      const { error: uploadError } = await supabase.storage.from('recipe-images').upload(filePath, file);
      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage.from('recipe-images').getPublicUrl(filePath);
      setImageUrl(publicUrl);
    } catch (err) {
      console.error('Error uploading image:', err);
      alert('이미지 업로드 중 오류가 발생했습니다.');
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || selectedTags.length === 0 || !instructions) {
      setError('모든 필수 항목을 입력해 주세요.');
      return;
    }

    try {
      setLoading(true);
      if (editId) {
        const { error: updateError } = await supabase.from('recipes').update({
          title,
          category,
          ingredients: selectedTags,
          instructions,
          time: time === '' ? 20 : time,
          difficulty,
          min_age: minAge === '' ? 0 : minAge,
          image_url: imageUrl,
        }).eq('id', editId);

        if (updateError) throw updateError;
        alert('레시피가 성공적으로 수정되었습니다!');
        navigate(`/recipe/${editId}`);
      } else {
        const { error: insertError } = await supabase.from('recipes').insert([{
          title,
          category,
          ingredients: selectedTags,
          instructions,
          time: time === '' ? 20 : time,
          difficulty,
          min_age: minAge === '' ? 0 : minAge,
          image_url: imageUrl,
          likes: 0,
          author_id: session?.user?.id
        }]);

        if (insertError) throw insertError;
        alert('레시피가 성공적으로 등록되었습니다!');
        navigate('/');
      }
    } catch (err) {
      console.error('Error saving recipe:', err);
      setError('저장 중 오류가 발생했습니다.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', background: 'var(--color-background)', padding: 'var(--space-8)' }} className="mobile-padding-x">
      <main style={{ maxWidth: '800px', margin: '0 auto' }}>
        <header style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-4)', marginBottom: 'var(--space-8)' }}>
          <button onClick={() => navigate(-1)} style={{ background: 'none', border: 'none', fontSize: 'var(--font-size-lg)', cursor: 'pointer' }}>←</button>
          <h1 style={{ margin: 0 }}>{editId ? '📝 나의 레시피 수정하기' : '나의 레시피 등록하기'}</h1>
        </header>

        <div style={{ background: 'var(--color-surface)', padding: 'var(--space-8)', borderRadius: 'var(--radius-xl)', boxShadow: 'var(--shadow-md)' }}>
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
            <label style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
              <strong style={{ color: 'var(--color-text)' }}>레시피 제목</strong>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="예: 소고기 미역죽"
                style={{
                  padding: 'var(--space-7)',
                  borderRadius: 'var(--radius-md)',
                  border: '1px solid var(--color-border)',
                  background: 'var(--color-background)',
                  color: 'var(--color-text)',
                  outline: 'none',
                  fontSize: 'var(--font-size-base)',
                  width: '100%'
                }}
              />
            </label>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-4)' }} className="mobile-grid-1">
              <label style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-1)' }}>
                <strong>카테고리</strong>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as any)}
                  style={{
                    padding: 'var(--space-3)',
                    borderRadius: 'var(--radius-md)',
                    border: '1px solid var(--color-border)',
                    background: 'var(--color-background)',
                    color: 'var(--color-text)',
                    outline: 'none',
                    fontSize: 'var(--font-size-base)',
                    width: '100%'
                  }}
                >
                  <option value="baby">이유식</option>
                  <option value="toddler">유아식</option>
                  <option value="convenience">편의점</option>
                </select>
              </label>
              <label style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-1)' }}>
                <strong>소요 시간 (분)</strong>
                <input
                  type="number"
                  value={time}
                  onChange={(e) => setTime(e.target.value === '' ? '' : parseInt(e.target.value, 10))}
                  style={{
                    padding: 'var(--space-3)',
                    borderRadius: 'var(--radius-md)',
                    border: '1px solid var(--color-border)',
                    background: 'var(--color-background)',
                    color: 'var(--color-text)',
                    outline: 'none',
                    fontSize: 'var(--font-size-base)',
                    width: '100%'
                  }}
                />
              </label>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-4)' }} className="mobile-grid-1">
              <label style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-1)' }}>
                <strong>난이도</strong>
                <select
                  value={difficulty}
                  onChange={(e) => setDifficulty(e.target.value as any)}
                  style={{
                    padding: 'var(--space-3)',
                    borderRadius: 'var(--radius-md)',
                    border: '1px solid var(--color-border)',
                    background: 'var(--color-background)',
                    color: 'var(--color-text)',
                    outline: 'none',
                    fontSize: 'var(--font-size-base)',
                    width: '100%'
                  }}
                >
                  <option value="쉬움">쉬움</option>
                  <option value="보통">보통</option>
                  <option value="어려움">어려움</option>
                </select>
              </label>
              <label style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-1)' }}>
                <strong>권장 개월수 (+개월)</strong>
                <input
                  type="number"
                  value={minAge}
                  onChange={(e) => setMinAge(e.target.value === '' ? '' : parseInt(e.target.value, 10))}
                  placeholder="예: 6"
                  style={{
                    padding: 'var(--space-3)',
                    borderRadius: 'var(--radius-md)',
                    border: '1px solid var(--color-border)',
                    background: 'var(--color-background)',
                    color: 'var(--color-text)',
                    outline: 'none',
                    fontSize: 'var(--font-size-base)',
                    width: '100%'
                  }}
                />
              </label>
            </div>

            <div>
              <strong>주요 재료 선택</strong>

              <div style={{ display: 'flex', gap: 'var(--space-2)', marginTop: 'var(--space-2)' }}>
                <input
                  type="text"
                  value={customIngredient}
                  onChange={(e) => setCustomIngredient(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAddCustomIngredient();
                    }
                  }}
                  placeholder="직접 입력 (예: 치즈)"
                  style={{
                    padding: 'var(--space-2) var(--space-3)',
                    borderRadius: 'var(--radius-md)',
                    border: '1px solid var(--color-border)',
                    background: 'var(--color-surface)',
                    color: 'var(--color-text)',
                    outline: 'none',
                    fontSize: 'var(--font-size-base)',
                    flexGrow: 1
                  }}
                />
                <button
                  type="button"
                  onClick={handleAddCustomIngredient}
                  style={{
                    padding: 'var(--space-2) var(--space-4)',
                    background: 'var(--color-primary)',
                    color: 'white',
                    border: 'none',
                    borderRadius: 'var(--radius-md)',
                    fontWeight: 'bold',
                    cursor: 'pointer',
                    fontSize: 'var(--font-size-sm)'
                  }}
                >
                  추가
                </button>
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-2)', marginTop: 'var(--space-4)' }}>
                {Array.from(new Set([...MASTER_INGREDIENTS, ...selectedTags])).map(ing => (
                  <IngredientChip key={ing} label={ing} selected={selectedTags.includes(ing)} onClick={() => toggleTag(ing)} />
                ))}
              </div>
            </div>

            <label style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-1)' }}>
              <strong>조리 방법</strong>
              <textarea value={instructions} onChange={(e) => setInstructions(e.target.value)} rows={6} placeholder="조리 순서를 상세히 적어주세요." style={{ padding: 'var(--space-2)', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)', fontFamily: 'inherit' }} />
            </label>

            <div>
              <strong>이미지 등록</strong>
              <div onDragOver={(e) => e.preventDefault()} style={{ border: '2px dashed var(--color-border)', padding: 'var(--space-6)', borderRadius: 'var(--radius-lg)', textAlign: 'center', marginTop: 'var(--space-2)', background: 'var(--color-background)' }}>
                {imageUrl ? (
                  <img src={imageUrl} alt="미리보기" style={{ maxWidth: '100%', maxHeight: '200px', borderRadius: 'var(--radius-md)' }} />
                ) : (
                  <p style={{ color: 'var(--color-text-muted)' }}>{uploading ? '업로드 중...' : '레시피 사진을 선택해 주세요'}</p>
                )}
                <input type="file" accept="image/*" onChange={handleImageUpload} disabled={uploading} style={{ marginTop: 'var(--space-4)', color: 'var(--color-text-muted)' }} />
              </div>
            </div>

            {error && <p style={{ color: 'var(--color-error)', fontSize: 'var(--font-size-sm)' }}>{error}</p>}

            <button type="submit" disabled={loading || uploading} style={{ padding: 'var(--space-4)', background: 'var(--color-primary)', color: 'white', border: 'none', borderRadius: 'var(--radius-lg)', fontWeight: 'bold', cursor: (loading || uploading) ? 'not-allowed' : 'pointer', fontSize: 'var(--font-size-base)', boxShadow: '0 4px 12px rgba(255, 107, 107, 0.3)' }}>
              {loading ? '처리 중...' : (editId ? '레시피 수정 완료' : '레시피 등록 완료')}
            </button>
          </form>
        </div>
      </main>
    </div>
  );
};

export default UserUploadPage;
