'use client';

import React, { useState } from 'react';
import './AssistantChat.css';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
}

export default function AssistantChat({ initialPrompt, country }: { initialPrompt?: string, country?: string | null }) {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      role: 'assistant',
      content: 'Hello! I am your Election Assistant. How can I help you understand the election process today?'
    }
  ]);
  const [input, setInput] = useState('');
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [isListening, setIsListening] = useState(false);

  const startListening = () => {
    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
      alert("Your browser doesn't support speech recognition. Please try Chrome or Edge.");
      return;
    }

    // @ts-ignore
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    const recognition = new SpeechRecognition();

    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.lang = 'en-US';

    recognition.onstart = () => {
      setIsListening(true);
    };

    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      setInput(prev => (prev ? prev + ' ' + transcript : transcript));
    };

    recognition.onerror = (event: any) => {
      console.error('Speech recognition error', event.error);
      if (event.error === 'network') {
        alert("Speech recognition network error. This typically happens in browsers that don't have access to the official Speech API (like Brave, Chromium, or some Electron apps). Please try using standard Google Chrome or Microsoft Edge.");
      } else {
        alert(`Speech recognition error: ${event.error}`);
      }
      setIsListening(false);
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognition.start();
  };

  React.useEffect(() => {
    if (initialPrompt) {
      const displayPrompt = initialPrompt.split('|')[0];
      setInput(displayPrompt);
    }
  }, [initialPrompt]);

  const speak = (text: string) => {
    if (!voiceEnabled || !window.speechSynthesis) return;
    window.speechSynthesis.cancel(); // Stop current speech
    const utterance = new SpeechSynthesisUtterance(text);
    // Optional: pick a specific voice here
    window.speechSynthesis.speak(utterance);
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;

    const userMsg: Message = { id: Date.now().toString(), role: 'user', content: input };
    const newMessages = [...messages, userMsg];
    setMessages(newMessages);
    setInput('');

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: newMessages.map(m => ({ role: m.role, content: m.content })),
          country: country,
        }),
      });

      if (!response.ok) {
        throw new Error('Network response was not ok');
      }

      const data = await response.json();
      
      if (data.error) {
         setMessages(prev => [...prev, { id: Date.now().toString(), role: 'assistant', content: `Error: ${data.error}` }]);
         speak(`Error: ${data.error}`);
      } else {
         setMessages(prev => [...prev, { id: Date.now().toString(), role: 'assistant', content: data.content }]);
         speak(data.content);
      }
    } catch (error) {
      console.error('Error fetching chat response:', error);
      const errMsg = 'Sorry, I encountered an error. Please try again later.';
      setMessages(prev => [...prev, { id: Date.now().toString(), role: 'assistant', content: errMsg }]);
      speak(errMsg);
    }
  };

  return (
    <div className="chat-container glass-panel">
      <div className="chat-header">
        <div className="chat-avatar">EA</div>
        <div style={{ flex: 1 }}>
          <h3 className="chat-title">
            Election Assistant 
            {country && <span style={{ marginLeft: '0.5rem', fontSize: '0.75rem', padding: '0.2rem 0.5rem', background: 'rgba(59, 130, 246, 0.2)', borderRadius: '12px', color: 'var(--text-primary)', verticalAlign: 'middle' }}>📍 {country}</span>}
          </h3>
          <span className="chat-status">Online</span>
        </div>
        <button 
          onClick={() => {
            if (voiceEnabled) window.speechSynthesis?.cancel();
            setVoiceEnabled(!voiceEnabled);
          }}
          style={{
            background: 'transparent',
            border: '1px solid var(--glass-border)',
            color: voiceEnabled ? 'var(--accent-primary)' : 'var(--text-secondary)',
            padding: '0.4rem 0.8rem',
            borderRadius: '20px',
            cursor: 'pointer',
            fontSize: '0.8rem',
            display: 'flex',
            alignItems: 'center',
            gap: '0.4rem',
            transition: 'all 0.2s ease'
          }}
        >
          {voiceEnabled ? (
            <>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon><path d="M15.54 8.46a5 5 0 0 1 0 7.07"></path><path d="M19.07 4.93a10 10 0 0 1 0 14.14"></path></svg>
              Voice On
            </>
          ) : (
            <>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon><line x1="23" y1="9" x2="17" y2="15"></line><line x1="17" y1="9" x2="23" y2="15"></line></svg>
              Voice Off
            </>
          )}
        </button>
      </div>
      <div className="chat-messages">
        {messages.map(msg => (
          <div key={msg.id} className={`chat-message ${msg.role}`}>
            <div className="message-content">{msg.content}</div>
          </div>
        ))}
      </div>
      <form className="chat-input-area" onSubmit={handleSend}>
        <button 
          type="button" 
          onClick={startListening}
          style={{
            background: isListening ? 'rgba(239, 68, 68, 0.2)' : 'transparent',
            color: isListening ? '#ef4444' : 'var(--text-secondary)',
            border: `1px solid ${isListening ? '#ef4444' : 'var(--glass-border)'}`,
            borderRadius: '50%',
            width: '44px',
            height: '44px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            transition: 'all 0.3s ease',
            animation: isListening ? 'pulse 1.5s infinite' : 'none',
            flexShrink: 0
          }}
          title="Click to speak"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"></path>
            <path d="M19 10v2a7 7 0 0 1-14 0v-2"></path>
            <line x1="12" y1="19" x2="12" y2="23"></line>
            <line x1="8" y1="23" x2="16" y2="23"></line>
          </svg>
        </button>
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask a question..."
          className="chat-input"
        />
        <button type="submit" className="glass-button chat-send-btn">Send</button>
      </form>
    </div>
  );
}
