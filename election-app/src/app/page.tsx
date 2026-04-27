'use client';

import React, { useState } from 'react';
import Timeline, { TimelineEvent } from '@/components/Timeline';
import StepCard from '@/components/StepCard';
import AssistantChat from '@/components/AssistantChat';
import PollingTrends from '@/components/PollingTrends';
import DailyFactToast from '@/components/DailyFactToast';

const electionEvents: TimelineEvent[] = [
  {
    id: '1',
    date: 'Jan - Jun 2024',
    title: 'Voter Registration',
    description: 'Ensure you are registered to vote in your current state/district.',
    isPast: true,
  },
  {
    id: '2',
    date: 'August 15, 2024',
    title: 'Primary Elections',
    description: 'Vote to select the final candidates representing each party.',
    isPast: true,
  },
  {
    id: '3',
    date: 'October 1, 2024',
    title: 'Debates & Campaigns',
    description: 'Candidates participate in national debates and local campaigning.',
    isPast: false,
  },
  {
    id: '4',
    date: 'November 5, 2024',
    title: 'Election Day',
    description: 'The final day to cast your vote at designated polling stations.',
    isPast: false,
  }
];

export default function Home() {
  const [events, setEvents] = useState<TimelineEvent[]>([]);
  const [isLoadingTimeline, setIsLoadingTimeline] = useState(true);
  const [country, setCountry] = useState<string | null>(null);
  const [askAssistantPrompt, setAskAssistantPrompt] = useState('');

  React.useEffect(() => {
    const initData = async () => {
      let detectedCountry = 'United States'; // Fallback
      try {
        const geoRes = await fetch('https://ipapi.co/json/');
        const geoData = await geoRes.json();
        if (geoData.country_name) {
          detectedCountry = geoData.country_name;
          setCountry(detectedCountry);
        }
      } catch (err) {
        console.error('Error fetching location:', err);
      }

      try {
        setIsLoadingTimeline(true);
        const timelineRes = await fetch('/api/timeline', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ country: detectedCountry })
        });
        const timelineData = await timelineRes.json();
        
        if (Array.isArray(timelineData) && timelineData.length > 0) {
          // Set the middle event as active by default, or the first one
          const activeIndex = Math.floor(timelineData.length / 2);
          setEvents(timelineData.map((evt, idx) => ({ ...evt, isActive: idx === activeIndex })));
        } else {
          // Fallback to static data if API fails or returns empty
          setEvents(electionEvents.map((evt, idx) => ({ ...evt, isActive: idx === 2 })));
        }
      } catch (err) {
        console.error('Error fetching timeline:', err);
        setEvents(electionEvents.map((evt, idx) => ({ ...evt, isActive: idx === 2 })));
      } finally {
        setIsLoadingTimeline(false);
      }
    };

    initData();
  }, []);
  
  const activeEvent = events.find(e => e.isActive) || events[0] || electionEvents[2];

  const handleSelectEvent = (selected: TimelineEvent) => {
    setEvents(events.map(evt => ({
      ...evt,
      isActive: evt.id === selected.id
    })));
  };

  const handleLearnMore = () => {
    // Append timestamp to string so that clicking the same button twice still triggers the useEffect
    setAskAssistantPrompt(`Can you explain the "${activeEvent?.title}" stage of the election in more detail?|${Date.now()}`);
  };

  return (
    <main style={{ padding: '2rem', maxWidth: '1200px', margin: '0 auto', width: '100%' }}>
      <header style={{ textAlign: 'center', marginBottom: '3rem', paddingTop: '2rem' }}>
        <h1 style={{ fontSize: '3rem', fontWeight: 700, marginBottom: '1rem', background: 'linear-gradient(135deg, var(--accent-primary), var(--accent-secondary))', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
          Interactive Election Guide
        </h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '1.2rem', maxWidth: '600px', margin: '0 auto' }}>
          Navigate the democratic process with clarity. Select a stage below or ask our AI assistant for help.
        </p>
      </header>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))', gap: '3rem', alignItems: 'start' }}>
        
        {/* Left Column: Timeline */}
        <section>
          <h2 style={{ fontSize: '1.5rem', marginBottom: '1.5rem', color: 'var(--text-primary)' }}>Election Timeline</h2>
          <div className="glass-panel" style={{ padding: '1rem' }}>
            {isLoadingTimeline ? (
              <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--accent-primary)' }}>
                <div style={{ fontSize: '1.2rem', animation: 'fadeIn 1s infinite alternate' }}>
                  Fetching live election dates for {country || 'your location'}...
                </div>
              </div>
            ) : (
              <Timeline events={events} onSelectEvent={handleSelectEvent} />
            )}
          </div>
        </section>

        {/* Right Column: Details & Assistant */}
        <section style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          
          <div>
            <h2 style={{ fontSize: '1.5rem', marginBottom: '1.5rem', color: 'var(--text-primary)' }}>Stage Details</h2>
            <StepCard 
              title={activeEvent.title}
              description={activeEvent.description}
              isActive={true}
              icon={
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
                </svg>
              }
            />
            <div style={{ marginTop: '1rem' }}>
              <button className="glass-button" style={{ width: '100%' }} onClick={handleLearnMore}>
                Learn more about {activeEvent.title}
              </button>
            </div>
          </div>

          <div>
            <h2 style={{ fontSize: '1.5rem', marginBottom: '1.5rem', color: 'var(--text-primary)' }}>Ask the Assistant</h2>
            <AssistantChat initialPrompt={askAssistantPrompt} country={country} />
          </div>

        </section>

      </div>

      <section style={{ marginTop: '4rem' }}>
        <h2 style={{ fontSize: '1.5rem', marginBottom: '1.5rem', color: 'var(--text-primary)' }}>Recent Polling Trends</h2>
        <PollingTrends country={country} />
      </section>

      <DailyFactToast country={country} />

    </main>
  );
}
