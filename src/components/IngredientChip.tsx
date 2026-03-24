import React from 'react';

interface IngredientChipProps {
  label: string;
  selected: boolean;
  onClick: () => void;
}

const IngredientChip: React.FC<IngredientChipProps> = ({ label, selected, onClick }) => {
  return (
    <button
      onClick={onClick}
      style={{
        padding: 'var(--space-2) var(--space-4)',
        margin: 'var(--space-1)',
        borderRadius: 'var(--radius-full)',
        border: '1px solid ' + (selected ? 'var(--color-primary)' : 'var(--color-border)'),
        background: selected ? 'var(--color-primary)' : 'var(--color-surface)',
        color: selected ? 'white' : 'var(--color-text)',
        cursor: 'pointer',
        fontSize: 'var(--font-size-sm)',
        transition: 'all 0.2s ease',
        whiteSpace: 'nowrap'
      }}
    >
      {label}
    </button>
  );
};

export default IngredientChip;
