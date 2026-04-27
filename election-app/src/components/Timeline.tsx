'use client';

import React from 'react';
import './Timeline.css';

export interface TimelineEvent {
  id: string;
  date: string;
  title: string;
  description: string;
  isPast: boolean;
  isActive?: boolean;
}

interface TimelineProps {
  events: TimelineEvent[];
  onSelectEvent: (event: TimelineEvent) => void;
}

export default function Timeline({ events, onSelectEvent }: TimelineProps) {
  return (
    <div className="timeline-container">
      <div className="timeline-line"></div>
      <div className="timeline-events">
        {events.map((event, index) => (
          <div 
            key={event.id} 
            className={`timeline-event-item animate-fade-in ${event.isPast ? 'past' : ''} ${event.isActive ? 'active' : ''}`}
            style={{ animationDelay: `${index * 0.1}s` }}
            onClick={() => onSelectEvent(event)}
          >
            <div className="timeline-marker"></div>
            <div className="timeline-content glass-panel">
              <div className="timeline-date">{event.date}</div>
              <h3 className="timeline-title">{event.title}</h3>
              <p className="timeline-desc">{event.description}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
