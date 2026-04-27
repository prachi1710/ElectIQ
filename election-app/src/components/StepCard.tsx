import React from 'react';

interface StepCardProps {
  title: string;
  description: string;
  icon?: React.ReactNode;
  isActive?: boolean;
}

export default function StepCard({ title, description, icon, isActive }: StepCardProps) {
  return (
    <div className={`glass-panel p-6 animate-fade-in ${isActive ? 'ring-2 ring-blue-500' : ''}`} style={{ padding: '1.5rem', marginBottom: '1rem', transition: 'all 0.3s ease' }}>
      <div style={{ display: 'flex', alignItems: 'center', marginBottom: '1rem' }}>
        {icon && (
          <div style={{ 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'center',
            width: '40px', 
            height: '40px', 
            borderRadius: '50%', 
            background: 'rgba(59, 130, 246, 0.2)',
            color: 'var(--accent-primary)',
            marginRight: '1rem'
          }}>
            {icon}
          </div>
        )}
        <h3 style={{ margin: 0, fontSize: '1.25rem', color: 'var(--text-primary)' }}>{title}</h3>
      </div>
      <p style={{ margin: 0, color: 'var(--text-secondary)', lineHeight: 1.6 }}>{description}</p>
    </div>
  );
}
