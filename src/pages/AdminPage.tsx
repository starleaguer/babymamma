import React, { useState, useEffect, useCallback } from 'react';
import { supabase } from '../lib/supabase';
import IngredientChip from '../components/IngredientChip';
import RecipeCard from '../components/RecipeCard';
import type { Recipe } from '../types';

const AdminPage: React.FC = () => {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<'baby' | 'toddler' | 'convenience'>('baby');
  const [instructions, setInstructions] = useState('');
  const [time, setTime] = useState(20);
  const [difficulty, setDifficulty] = useState<'쉬움' | '보통' | '어려움'>('쉬움');
  const [minAge, setMinAge] = useState(0);
  const [imageUrl, setImageUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState<'all' | 'baby' | 'toddler' | 'convenience'>('all');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [showPreview, setShowPreview] = useState(true);

  // Master Ingredient Tags
  const [masterIngredients, setMasterIngredients] = useState<string[]>(['닭고기', '소고기', '돼지고기', '당근', '양파', '감자', '브로콜리', '고구마', '단호박', '사과', '바나나']);
  const [newTag, setNewTag] = useState('');
  const [selectedTags, setSelectedTags] = useState<string[]>([]);

  const stats = {
    total: recipes.length,
    baby: recipes.filter(r => r.category === 'baby').length,
    toddler: recipes.filter(r => r.category === 'toddler').length,
    convenience: recipes.filter(r => r.category === 'convenience').length,
  };

  const filteredRecipes = recipes.filter(recipe => {
    const matchesSearch = recipe.title.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = filterCategory === 'all' || recipe.category === filterCategory;
    return matchesSearch && matchesCategory;
  });

  const handleLogout = async () => {
    await supabase.auth.signOut();
  };

  const fetchRecipes = useCallback(async () => {
    try {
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
      setError('데이터를 불러오는 중 오류가 발생했습니다.');
    }
  }, []);

  useEffect(() => {
    fetchRecipes();
  }, [fetchRecipes]);

  const resetForm = () => {
    setEditingId(null);
    setTitle('');
    setCategory('baby');
    setSelectedTags([]);
    setInstructions('');
    setTime(20);
    setDifficulty('쉬움');
    setMinAge(0);
    setImageUrl('');
    setError(null);
  };

  const handleEdit = (recipe: Recipe) => {
    setEditingId(recipe.id);
    setTitle(recipe.title);
    setCategory(recipe.category);
    setSelectedTags(recipe.ingredients);
    setInstructions(recipe.instructions);
    setTime(recipe.time || 20);
    setDifficulty(recipe.difficulty || '쉬움');
    setMinAge(recipe.min_age || 0);
    setImageUrl(recipe.image_url || '');
    setError(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const toggleTag = (tag: string) => {
    setSelectedTags(prev => 
      prev.includes(tag) ? prev.filter(t => t !== tag) : [...prev, tag]
    );
  };

  const addMasterTag = () => {
    if (newTag && !masterIngredients.includes(newTag)) {
      setMasterIngredients(prev => [...prev, newTag]);
      setNewTag('');
    }
  };

  const uploadFile = async (file: File) => {
    try {
      setError(null);
      const fileExt = file.name.split('.').pop();
      const fileName = `${Date.now()}_${Math.random().toString(36).substring(7)}.${fileExt}`;
      const filePath = `recipes/${fileName}`;

      setUploading(true);
      const { error: uploadError } = await supabase.storage
        .from('recipe-images')
        .upload(filePath, file);

      if (uploadError) throw uploadError;

      const { data } = supabase.storage
        .from('recipe-images')
        .getPublicUrl(filePath);

      setImageUrl(data.publicUrl);
    } catch (err) {
      const errorObj = err as Error;
      console.error('Upload error:', errorObj);
      setError(`이미지 업로드 실패: ${errorObj.message}`);
    } finally {
      setUploading(false);
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      uploadFile(e.target.files[0]);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      uploadFile(e.dataTransfer.files[0]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || selectedTags.length === 0 || !instructions) {
      setError('필수 항목을 모두 입력해주세요.');
      return;
    }
    
    try {
      setLoading(true);
      setError(null);
      const recipeData = {
        title,
        category,
        ingredients: selectedTags,
        instructions,
        time,
        difficulty,
        min_age: minAge,
        image_url: imageUrl,
      };

      let submitError;
      if (editingId) {
        const { error: updateError } = await supabase.from('recipes').update(recipeData).eq('id', editingId);
        submitError = updateError;
      } else {
        const { error: insertError } = await supabase.from('recipes').insert([recipeData]);
        submitError = insertError;
      }

      if (submitError) throw submitError;
      
      alert(editingId ? '수정 완료!' : '등록 완료!');
      resetForm();
      fetchRecipes();
    } catch (err) {
      const errorObj = err as Error;
      console.error('Submit error:', errorObj);
      setError(`저장 중 오류가 발생했습니다: ${errorObj.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('정말 삭제하시겠습니까?')) return;
    try {
      const { error: deleteError } = await supabase.from('recipes').delete().eq('id', id);
      if (deleteError) throw deleteError;
      fetchRecipes();
    } catch (err) {
      const errorObj = err as Error;
      setError(`삭제 실패: ${errorObj.message}`);
    }
  };

  const handleBulkDelete = async () => {
    if (selectedIds.length === 0) return;
    if (!window.confirm(`${selectedIds.length}개를 일괄 삭제하시겠습니까?`)) return;
    try {
      const { error: bulkError } = await supabase.from('recipes').delete().in('id', selectedIds);
      if (bulkError) throw bulkError;
      setSelectedIds([]); 
      fetchRecipes();
    } catch (err) {
      const errorObj = err as Error;
      setError(`삭제 실패: ${errorObj.message}`);
    }
  };

  const exportToCSV = () => {
    const headers = ['Title', 'Category', 'Ingredients', 'Time', 'Difficulty', 'Min Age', 'Likes'];
    const rows = recipes.map(r => [r.title, r.category, r.ingredients.join(', '), r.time, r.difficulty, r.min_age, r.likes]);
    const csvContent = [headers, ...rows].map(e => e.join(',')).join('\n');
    const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `recipes_${new Date().toLocaleDateString()}.csv`;
    link.click();
  };

  return (
    <div style={{ padding: 'var(--space-8)', maxWidth: '1400px', margin: '0 auto', fontFamily: 'var(--font-sans)', background: 'var(--color-background)', minHeight: '100vh' }} className="mobile-padding-x">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-8)' }}>
        <h1 style={{ margin: 0, color: 'var(--color-primary)', fontSize: 'var(--font-size-xl)' }}>ADMIN APEX</h1>
        <div style={{ display: 'flex', gap: 'var(--space-2)' }}>
          <button onClick={() => setShowPreview(!showPreview)} style={{ padding: 'var(--space-2) var(--space-4)', background: showPreview ? 'var(--color-text-muted)' : 'var(--color-primary)', color: 'white', border: 'none', borderRadius: 'var(--radius-md)', cursor: 'pointer', fontSize: 'var(--font-size-sm)', fontWeight: 'bold' }}>
            {showPreview ? '미리보기 숨기기' : '라이브 미리보기'}
          </button>
          <button onClick={exportToCSV} style={{ padding: 'var(--space-2) var(--space-4)', background: 'var(--color-success)', color: 'white', border: 'none', borderRadius: 'var(--radius-md)', cursor: 'pointer', fontSize: 'var(--font-size-sm)', fontWeight: 'bold' }}>CSV</button>
          <button onClick={handleLogout} style={{ padding: 'var(--space-2) var(--space-4)', background: 'var(--color-surface)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-md)', cursor: 'pointer', fontSize: 'var(--font-size-sm)' }}>로그아웃</button>
        </div>
      </div>

      {error && (
        <div style={{ 
          padding: 'var(--space-4)', 
          marginBottom: 'var(--space-6)', 
          background: 'var(--color-primary-soft)', 
          color: 'var(--color-primary)', 
          borderRadius: 'var(--radius-lg)',
          border: '1px solid var(--color-primary)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center'
        }}>
          <span>{error}</span>
          <button onClick={() => setError(null)} style={{ background: 'none', border: 'none', color: 'var(--color-primary)', cursor: 'pointer', fontWeight: 'bold' }}>✕</button>
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 'var(--space-4)', marginBottom: 'var(--space-8)' }} className="mobile-grid-1">
        <div style={{ padding: 'var(--space-6)', background: 'var(--color-surface)', borderRadius: 'var(--radius-lg)', textAlign: 'center', border: '1px solid var(--color-border)', boxShadow: 'var(--shadow-sm)' }}>
          <h3 style={{ margin: 0, fontSize: 'var(--font-size-sm)', color: 'var(--color-text-muted)' }}>전체</h3>
          <p style={{ fontSize: 'var(--font-size-xl)', fontWeight: 'bold', margin: 'var(--space-2) 0 0' }}>{stats.total}</p>
        </div>
        <div style={{ padding: 'var(--space-6)', background: 'var(--color-surface)', borderRadius: 'var(--radius-lg)', textAlign: 'center', border: '1px solid var(--color-primary-soft)', boxShadow: 'var(--shadow-sm)' }}>
          <h3 style={{ margin: 0, fontSize: 'var(--font-size-sm)', color: 'var(--color-text-muted)' }}>이유식</h3>
          <p style={{ fontSize: 'var(--font-size-xl)', fontWeight: 'bold', margin: 'var(--space-2) 0 0', color: 'var(--color-primary)' }}>{stats.baby}</p>
        </div>
        <div style={{ padding: 'var(--space-6)', background: 'var(--color-surface)', borderRadius: 'var(--radius-lg)', textAlign: 'center', border: '1px solid var(--color-secondary-soft)', boxShadow: 'var(--shadow-sm)' }}>
          <h3 style={{ margin: 0, fontSize: 'var(--font-size-sm)', color: 'var(--color-text-muted)' }}>유아식</h3>
          <p style={{ fontSize: 'var(--font-size-xl)', fontWeight: 'bold', margin: 'var(--space-2) 0 0', color: 'var(--color-secondary)' }}>{stats.toddler}</p>
        </div>
        <div style={{ padding: 'var(--space-6)', background: 'var(--color-surface)', borderRadius: 'var(--radius-lg)', textAlign: 'center', border: '1px solid #E6FFFA', boxShadow: 'var(--shadow-sm)' }}>
          <h3 style={{ margin: 0, fontSize: 'var(--font-size-sm)', color: 'var(--color-text-muted)' }}>편의점</h3>
          <p style={{ fontSize: 'var(--font-size-xl)', fontWeight: 'bold', margin: 'var(--space-2) 0 0', color: 'var(--color-success)' }}>{stats.convenience}</p>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: showPreview ? '1fr 400px' : '1fr', gap: 'var(--space-8)', marginBottom: 'var(--space-8)' }} className="mobile-grid-1">
        {/* Form Section */}
        <div style={{ background: 'var(--color-surface)', padding: 'var(--space-6)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--color-border)', boxShadow: 'var(--shadow-sm)' }}>
          <h2 style={{ marginTop: 0, fontSize: 'var(--font-size-lg)' }}>{editingId ? '📝 레시피 수정' : '➕ 새 레시피 등록'}</h2>
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
            <label style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-1)' }}>
              <strong>제목</strong>
              <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} required style={{ padding: 'var(--space-2)', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)' }} />
            </label>

            <div>
              <strong>카테고리</strong>
              <div style={{ display: 'flex', gap: 'var(--space-4)', marginTop: 'var(--space-1)' }}>
                <label style={{ cursor: 'pointer' }}><input type="radio" checked={category === 'baby'} onChange={() => setCategory('baby')} /> 이유식</label>
                <label style={{ cursor: 'pointer' }}><input type="radio" checked={category === 'toddler'} onChange={() => setCategory('toddler')} /> 유아식</label>
                <label style={{ cursor: 'pointer' }}><input type="radio" checked={category === 'convenience'} onChange={() => setCategory('convenience')} /> 편의점</label>
              </div>
            </div>

            <div>
              <strong>재료 태그</strong>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-1)', margin: 'var(--space-2) 0', padding: 'var(--space-4)', background: 'var(--color-background)', borderRadius: 'var(--radius-md)' }}>
                {masterIngredients.map(tag => (
                  <IngredientChip 
                    key={tag} 
                    label={tag} 
                    selected={selectedTags.includes(tag)} 
                    onClick={() => toggleTag(tag)} 
                  />
                ))}
              </div>
              <div style={{ display: 'flex', gap: 'var(--space-2)' }}>
                <input type="text" placeholder="새 태그..." value={newTag} onChange={(e) => setNewTag(e.target.value)} style={{ flex: 1, padding: 'var(--space-2)', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)' }} />
                <button type="button" onClick={addMasterTag} style={{ padding: 'var(--space-2) var(--space-4)', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)', cursor: 'pointer' }}>추가</button>
              </div>
            </div>

            <label style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-1)' }}>
              <strong>조리법</strong>
              <textarea value={instructions} onChange={(e) => setInstructions(e.target.value)} required style={{ height: '150px', padding: 'var(--space-2)', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)', resize: 'vertical' }} />
            </label>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-4)' }} className="mobile-grid-1">
              <label style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-1)' }}>
                <strong>소요시간(분)</strong>
                <input type="number" value={time} onChange={(e) => setTime(Number(e.target.value))} style={{ padding: 'var(--space-2)', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)' }} />
              </label>
              <label style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-1)' }}>
                <strong>난이도</strong>
                <select value={difficulty} onChange={(e) => setDifficulty(e.target.value as '쉬움' | '보통' | '어려움')} style={{ padding: 'var(--space-2)', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)' }}>
                  <option value="쉬움">쉬움</option>
                  <option value="보통">보통</option>
                  <option value="어려움">어려움</option>
                </select>
              </label>
            </div>

            <label style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-1)' }}>
              <strong>권장 개월수 (개월 이상)</strong>
              <input type="number" value={minAge} onChange={(e) => setMinAge(Number(e.target.value))} style={{ padding: 'var(--space-2)', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)' }} />
            </label>

            <div onDragOver={(e) => e.preventDefault()} onDrop={handleDrop} style={{ border: '2px dashed var(--color-border)', padding: 'var(--space-6)', borderRadius: 'var(--radius-lg)', textAlign: 'center', background: 'var(--color-background)' }}>
              <p style={{ margin: '0 0 var(--space-4)', color: 'var(--color-text-muted)' }}>이미지를 드래그하거나 클릭</p>
              <input type="file" accept="image/*" onChange={handleImageUpload} disabled={uploading} style={{ fontSize: 'var(--font-size-sm)', color: 'var(--color-text-muted)' }} />
              {uploading && <p style={{ color: 'var(--color-secondary)', margin: 'var(--space-2) 0', fontSize: 'var(--font-size-sm)' }}>업로드 중...</p>}
            </div>

            <div style={{ display: 'flex', gap: 'var(--space-2)', marginTop: 'var(--space-2)' }}>
              <button type="submit" disabled={loading || uploading} style={{ flex: 2, padding: 'var(--space-4)', background: 'var(--color-primary)', color: 'white', border: 'none', borderRadius: 'var(--radius-md)', cursor: 'pointer', fontWeight: 'bold', fontSize: 'var(--font-size-base)' }}>{loading ? '처리 중...' : editingId ? '수정 완료' : '레시피 등록'}</button>
              {editingId && <button type="button" onClick={resetForm} style={{ flex: 1, padding: 'var(--space-4)', background: 'var(--color-surface)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-md)', cursor: 'pointer' }}>취소</button>}
            </div>
          </form>
        </div>

        {/* Live Preview Section */}
        {showPreview && (
          <div>
            <h2 style={{ marginTop: 0, color: 'var(--color-text-muted)', fontSize: 'var(--font-size-lg)' }}>👀 라이브 미리보기</h2>
            <div style={{ position: 'sticky', top: 'var(--space-8)' }}>
              <RecipeCard 
                id="preview"
                title={title || '레시피 제목'}
                category={category}
                ingredients={selectedTags}
                imageUrl={imageUrl}
                time={time}
                difficulty={difficulty}
                likes={0}
                min_age={minAge}
                session={null}
              />
              <div style={{ marginTop: 'var(--space-4)', background: 'var(--color-surface)', padding: 'var(--space-4)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--color-border)', boxShadow: 'var(--shadow-sm)' }}>
                <h4 style={{ margin: '0 0 var(--space-2) 0', fontSize: 'var(--font-size-sm)' }}>조리법 미리보기</h4>
                <p style={{ margin: 0, fontSize: 'var(--font-size-sm)', color: 'var(--color-text-muted)', whiteSpace: 'pre-wrap', lineHeight: '1.5' }}>{instructions || '조리법이 여기에 표시됩니다...'}</p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* List Section */}
      <div style={{ background: 'var(--color-surface)', padding: 'var(--space-6)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--color-border)', boxShadow: 'var(--shadow-sm)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-6)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-4)' }}>
            <h2 style={{ margin: 0, fontSize: 'var(--font-size-lg)' }}>📋 레시피 목록</h2>
            {selectedIds.length > 0 && <button onClick={handleBulkDelete} style={{ color: 'white', background: 'var(--color-error)', border: 'none', padding: 'var(--space-2) var(--space-4)', borderRadius: 'var(--radius-md)', cursor: 'pointer', fontWeight: 'bold', fontSize: 'var(--font-size-xs)' }}>{selectedIds.length}개 삭제</button>}
          </div>
          <div style={{ display: 'flex', gap: 'var(--space-2)' }}>
            <select value={filterCategory} onChange={(e) => setFilterCategory(e.target.value as 'all' | 'baby' | 'toddler' | 'convenience')} style={{ padding: 'var(--space-2)', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)' }}>
              <option value="all">전체</option>
              <option value="baby">이유식</option>
              <option value="toddler">유아식</option>
              <option value="convenience">편의점</option>
            </select>
            <input type="text" placeholder="검색..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} style={{ padding: 'var(--space-2)', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)', width: '200px' }} />
          </div>
        </div>
        <div style={{ maxHeight: '600px', overflowY: 'auto', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ textAlign: 'left', background: 'var(--color-background)', position: 'sticky', top: 0 }}>
                <th style={{ padding: 'var(--space-4)' }}><input type="checkbox" onChange={(e) => setSelectedIds(e.target.checked ? filteredRecipes.map(r => r.id) : [])} /></th>
                <th style={{ padding: 'var(--space-4)' }}>제목</th>
                <th style={{ padding: 'var(--space-4)' }}>카테고리</th>
                <th style={{ padding: 'var(--space-4)', textAlign: 'right' }}>작업</th>
              </tr>
            </thead>
            <tbody>
              {filteredRecipes.map(r => (
                <tr key={r.id} style={{ borderBottom: '1px solid var(--color-border)' }}>
                  <td style={{ padding: 'var(--space-4)' }}><input type="checkbox" checked={selectedIds.includes(r.id)} onChange={() => setSelectedIds(prev => prev.includes(r.id) ? prev.filter(i => i !== r.id) : [...prev, r.id])} /></td>
                  <td style={{ padding: 'var(--space-4)' }}><strong style={{ fontSize: 'var(--font-size-sm)' }}>{r.title}</strong></td>
                  <td style={{ padding: 'var(--space-4)' }}>
                    <span style={{ 
                      fontSize: 'var(--font-size-xs)', 
                      padding: 'var(--space-1) var(--space-2)', 
                      borderRadius: 'var(--radius-sm)', 
                      background: r.category === 'baby' ? 'var(--color-primary-soft)' : r.category === 'toddler' ? 'var(--color-secondary-soft)' : '#E6FFFA', 
                      color: r.category === 'baby' ? 'var(--color-primary)' : r.category === 'toddler' ? 'var(--color-secondary)' : 'var(--color-success)', 
                      fontWeight: 'bold' 
                    }}>
                      {r.category === 'baby' ? '이유식' : r.category === 'toddler' ? '유아식' : '편의점'}
                    </span>
                  </td>
                  <td style={{ padding: 'var(--space-4)', textAlign: 'right' }}>
                    <button onClick={() => handleEdit(r)} style={{ color: 'var(--color-secondary)', border: 'none', background: 'none', cursor: 'pointer', fontWeight: 'bold', fontSize: 'var(--font-size-sm)' }}>수정</button>
                    <button onClick={() => handleDelete(r.id)} style={{ color: 'var(--color-error)', border: 'none', background: 'none', cursor: 'pointer', marginLeft: 'var(--space-2)', fontSize: 'var(--font-size-sm)' }}>삭제</button>
                  </td>
                </tr>
              ))}
              {filteredRecipes.length === 0 && (
                <tr>
                  <td colSpan={4} style={{ textAlign: 'center', padding: 'var(--space-8)', color: 'var(--color-text-muted)' }}>데이터가 없습니다.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AdminPage;
