import React from 'react';

interface CategoryTabProps {
  activeCategory: 'baby' | 'toddler' | 'convenience';
  onChange: (category: 'baby' | 'toddler' | 'convenience') => void;
}

const CategoryTab: React.FC<CategoryTabProps> = ({ activeCategory, onChange }) => {
  return (
    <div style={{ 
      display: 'flex', 
      justifyContent: 'center', 
      margin: 'var(--space-8) 0', 
      gap: 'var(--space-4)',
      flexWrap: 'wrap'
    }}>
      {[
        { id: 'baby', label: '👶 이유식', color: 'var(--color-primary)' },
        { id: 'toddler', label: '🧒 유아식', color: 'var(--color-secondary)' },
        { id: 'convenience', label: '🛒 편의점', color: 'var(--color-success)' }
      ].map((cat) => (
        <button
          key={cat.id}
          onClick={() => onChange(cat.id as any)}
          className={activeCategory === cat.id ? 'animate-fade-in' : ''}
          style={{
            padding: 'var(--space-2) var(--space-8)',
            fontSize: 'var(--font-size-base)',
            fontWeight: 'bold',
            cursor: 'pointer',
            borderRadius: 'var(--radius-full)',
            border: '2px solid transparent',
            borderColor: activeCategory === cat.id ? cat.color : 'var(--color-border)',
            background: activeCategory === cat.id ? cat.color : 'var(--color-surface)',
            color: activeCategory === cat.id ? 'white' : 'var(--color-text-muted)',
            boxShadow: activeCategory === cat.id ? `0 8px 16px ${cat.color}33` : 'var(--shadow-sm)',
            transition: 'all 0.3s cubic-bezier(0.165, 0.84, 0.44, 1)',
            transform: activeCategory === cat.id ? 'scale(1.05)' : 'scale(1)',
          }}
        >
          {cat.label}
        </button>
      ))}
    </div>
  );
};

export default CategoryTab;
