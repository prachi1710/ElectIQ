'use client';

import React, { useEffect, useState } from 'react';

export default function DailyFactToast({ country }: { country: string | null }) {
  const [fact, setFact] = useState<string | null>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    // Only fetch if we have a country
    if (!country) return;

    const today = new Date().toLocaleDateString();
    const lastSeenDate = localStorage.getItem('lastFactDate');

    // For testing: to see it on every refresh, comment out the next line.
    // if (lastSeenDate === today) return;

    const fetchFact = async () => {
      try {
        const res = await fetch('/api/fact', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ country })
        });
        
        if (res.ok) {
          const data = await res.json();
          if (data.fact) {
            setFact(data.fact);
            setIsVisible(true);
            localStorage.setItem('lastFactDate', today);
          }
        }
      } catch (err) {
        console.error('Failed to fetch daily fact', err);
      }
    };

    // Add a slight delay for dramatic effect
    const timer = setTimeout(() => {
      fetchFact();
    }, 2000);

    return () => clearTimeout(timer);
  }, [country]);

  if (!isVisible || !fact) return null;

  return (
    <div 
      className="glass-panel"
      style={{
        position: 'fixed',
        bottom: '2rem',
        right: '2rem',
        width: '320px',
        padding: '1.5rem',
        zIndex: 1000,
        boxShadow: '0 10px 25px rgba(0,0,0,0.5)',
        animation: 'slideUp 0.5s cubic-bezier(0.16, 1, 0.3, 1) forwards',
        borderLeft: '4px solid var(--accent-primary)'
      }}
    >
      <button 
        onClick={() => setIsVisible(false)}
        style={{
          position: 'absolute',
          top: '0.5rem',
          right: '0.5rem',
          background: 'none',
          border: 'none',
          color: 'var(--text-secondary)',
          cursor: 'pointer',
          fontSize: '1.2rem'
        }}
      >
        ×
      </button>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
        <span style={{ fontSize: '1.2rem' }}>💡</span>
        <h4 style={{ margin: 0, color: 'var(--text-primary)', fontSize: '1rem' }}>Did You Know?</h4>
      </div>
      <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
        {fact}
      </p>
      
      <style dangerouslySetInnerHTML={{__html: `
        @keyframes slideUp {
          from { opacity: 0; transform: translateY(50px) scale(0.9); }
          to { opacity: 1; transform: translateY(0) scale(1); }
        }
      `}} />
    </div>
  );
}
