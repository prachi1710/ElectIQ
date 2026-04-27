'use client';

import React, { useEffect, useState } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

interface Candidate {
  key: string;
  name: string;
  color: string;
}

interface PollingData {
  candidates: Candidate[];
  data: any[];
}

export default function PollingTrends({ country }: { country: string | null }) {
  const [pollingData, setPollingData] = useState<PollingData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchPolls = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const res = await fetch('/api/polls', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ country: country || 'United States' })
        });
        
        if (!res.ok) throw new Error('Failed to fetch polling data');
        
        const data = await res.json();
        if (data.error) throw new Error(data.error);
        
        setPollingData(data);
      } catch (err: any) {
        setError(err.message || 'An error occurred');
      } finally {
        setIsLoading(false);
      }
    };

    fetchPolls();
  }, [country]);

  if (isLoading) {
    return (
      <div className="glass-panel" style={{ height: '400px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ color: 'var(--accent-primary)', animation: 'fadeIn 1s infinite alternate', fontSize: '1.2rem' }}>
          Generating polling trends for {country || 'your location'}...
        </div>
      </div>
    );
  }

  if (error || !pollingData || !pollingData.data || pollingData.data.length === 0) {
    return (
      <div className="glass-panel" style={{ height: '400px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-secondary)' }}>
        <p>Could not load polling trends at this time.</p>
      </div>
    );
  }

  return (
    <div className="glass-panel" style={{ padding: '2rem', height: '400px', width: '100%' }}>
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={pollingData.data} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
          <XAxis dataKey="month" stroke="var(--text-secondary)" tick={{ fill: 'var(--text-secondary)' }} />
          <YAxis 
            stroke="var(--text-secondary)" 
            tick={{ fill: 'var(--text-secondary)' }} 
            domain={['auto', 'auto']}
            tickFormatter={(value) => `${value}%`}
          />
          <Tooltip 
            contentStyle={{ backgroundColor: 'var(--bg-secondary)', border: '1px solid var(--glass-border)', borderRadius: '8px', color: 'var(--text-primary)' }}
            itemStyle={{ color: 'var(--text-primary)' }}
          />
          <Legend wrapperStyle={{ paddingTop: '1rem' }} />
          {pollingData.candidates.map((candidate) => (
            <Line 
              key={candidate.key}
              type="monotone" 
              dataKey={candidate.key} 
              name={candidate.name}
              stroke={candidate.color} 
              strokeWidth={3}
              activeDot={{ r: 8 }}
              dot={{ r: 4, strokeWidth: 2 }}
            />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
