import React, { useState, useEffect, useRef } from 'react';
import './AiAssistance.css';
import { useNavigate } from 'react-router-dom';

function AiAssistance() {
  const [messages, setMessages] = useState([
    { 
      sender: 'bot', 
      text: 'Hello! I am your AI mental health assistant. I\'m here to listen, support, and help you through whatever you\'re experiencing. How are you feeling today?',
      timestamp: new Date()
    }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const navigate = useNavigate();
  const messagesEndRef = useRef(null);
  const textareaRef = useRef(null);

  // Scroll to bottom when new message appears
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ 
      behavior: 'smooth',
      block: 'end'
    });
  }, [messages, isLoading]);

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = Math.min(textareaRef.current.scrollHeight, 120) + 'px';
    }
  }, [input]);

  const sendMessage = async () => {
    const userMessage = input.trim();
    if (!userMessage || isLoading) return;

    // Clear previous errors
    setError('');

    // Add user's message with timestamp
    const userMessageObj = { 
      sender: 'user', 
      text: userMessage,
      timestamp: new Date()
    };
    setMessages(prev => [...prev, userMessageObj]);
    setInput('');
    setIsLoading(true);
    setIsTyping(true);

    try {
      const response = await fetch('http://localhost:5000/api/chat', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({ message: userMessage })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || `Server error: ${response.status}`);
      }

      const data = await response.json();
      
      // Simulate typing delay for better UX
      setTimeout(() => {
        setIsTyping(false);
        setMessages(prev => [...prev, { 
          sender: 'bot', 
          text: data.reply,
          timestamp: new Date()
        }]);
        setIsLoading(false);
      }, 1000);

    } catch (error) {
      console.error('Error fetching AI response:', error);
      setIsTyping(false);
      setError(error.message);
      setMessages(prev => [...prev, { 
        sender: 'bot', 
        text: "I apologize, but I'm having trouble connecting right now. Please try again in a moment.",
        timestamp: new Date()
      }]);
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const handleQuickMessage = (message) => {
    setInput(message);
  };

  const formatTime = (timestamp) => {
    return new Date(timestamp).toLocaleTimeString([], { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };

  const clearChat = () => {
    setMessages([
      { 
        sender: 'bot', 
        text: 'Hello! I am your AI mental health assistant. I\'m here to listen, support, and help you through whatever you\'re experiencing. How are you feeling today?',
        timestamp: new Date()
      }
    ]);
    setError('');
  };

  const quickMessages = [
    "I'm feeling anxious today",
    "I've been really stressed",
    "I'm feeling sad and lonely",
    "I need help with sleep",
    "I'm having relationship issues",
    "I'm feeling overwhelmed at work"
  ];

  return (
    <div className="ai-assistance-container">
      {/* Header */}
      <header className="ai-header">
        <div className="header-content">
          <div className="header-left">
            <div className="ai-avatar">🧠</div>
            <div>
              <h2>Mental Health Assistant</h2>
              <p className="subtitle">I'm here to listen and support you</p>
            </div>
          </div>
          <div className="header-actions">
            <button 
              className="clear-btn"
              onClick={clearChat}
              title="Clear conversation"
            >
              Clear Chat
            </button>
            <button 
              className="back-btn"
              onClick={() => navigate('/dashboard')}
            >
              Back to Dashboard
            </button>
          </div>
        </div>
      </header>

      {/* Error Banner */}
      {error && (
        <div className="error-banner">
          <span>⚠️ {error}</span>
          <button onClick={() => setError('')} className="error-close">×</button>
        </div>
      )}

      {/* Quick Message Suggestions */}
      {messages.length === 1 && (
        <div className="quick-messages">
          <p>Quick start:</p>
          <div className="quick-buttons">
            {quickMessages.map((msg, index) => (
              <button
                key={index}
                className="quick-btn"
                onClick={() => handleQuickMessage(msg)}
                disabled={isLoading}
              >
                {msg}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Messages Container */}
      <div className="ai-messages">
        {messages.map((message, index) => (
          <div 
            key={index} 
            className={`message-container ${message.sender}-container`}
          >
            <div className={`message ${message.sender}-message`}>
              <div className="message-text">{message.text}</div>
              <div className="message-time">
                {formatTime(message.timestamp)}
              </div>
            </div>
          </div>
        ))}
        
        {isTyping && (
          <div className="message-container bot-container">
            <div className="message bot-message typing-indicator">
              <div className="typing-dots">
                <span></span>
                <span></span>
                <span></span>
              </div>
              <div className="message-time">Now</div>
            </div>
          </div>
        )}
        
        <div ref={messagesEndRef} className="scroll-anchor" />
      </div>

      {/* Input Area */}
      <div className="ai-input-area">
        <div className="input-container">
          <textarea
            ref={textareaRef}
            placeholder="Share what's on your mind... (Press Enter to send, Shift+Enter for new line)"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={handleKeyPress}
            disabled={isLoading}
            rows={1}
            className="message-input"
          />
          <button 
            onClick={sendMessage}
            disabled={isLoading || !input.trim()}
            className="send-button"
            title="Send message"
          >
            {isLoading ? (
              <div className="spinner"></div>
            ) : (
              <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"/>
              </svg>
            )}
          </button>
        </div>
        
        <div className="input-hint">
          💡 This is a safe space. Share whatever feels comfortable.
        </div>
      </div>
    </div>
  );
}

export default AiAssistance;