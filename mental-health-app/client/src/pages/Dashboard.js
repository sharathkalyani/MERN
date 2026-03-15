import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import * as faceapi from 'face-api.js';
import './Dashboard.css';

const Dashboard = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [currentMood, setCurrentMood] = useState('Happy');
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [chatMessages, setChatMessages] = useState([]);
  const [userInput, setUserInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isCameraLoading, setIsCameraLoading] = useState(true);
  const [faceApiReady, setFaceApiReady] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const chatContainerRef = useRef(null);
  const videoRef = useRef(null);

  // Auth check
  useEffect(() => {
    checkAuth();
    loadFaceApiModels();
    
    return () => {
      // Cleanup video stream
      if (videoRef.current && videoRef.current.srcObject) {
        videoRef.current.srcObject.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  useEffect(() => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
    }
  }, [chatMessages]);

  // Realtime face mood detection
  const loadFaceApiModels = async () => {
    try {
      setIsCameraLoading(true);
      await faceapi.nets.tinyFaceDetector.loadFromUri('/models');
      await faceapi.nets.faceExpressionNet.loadFromUri('/models');
      setFaceApiReady(true);
      startVideo();
    } catch (error) {
      console.error('Face API models load failed:', error);
      setCurrentMood('Analysis Unavailable');
    } finally {
      setIsCameraLoading(false);
    }
  };

  const startVideo = () => {
    navigator.mediaDevices.getUserMedia({ 
      video: { 
        width: 300, 
        height: 225,
        facingMode: 'user' 
      } 
    })
      .then(stream => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      })
      .catch(err => {
        console.error('Error accessing webcam:', err);
        setCurrentMood('Camera Not Available');
      });
  };

  const handleVideoPlay = () => {
    const interval = setInterval(async () => {
      if (videoRef.current && videoRef.current.readyState === 4) {
        const detections = await faceapi.detectAllFaces(
          videoRef.current,
          new faceapi.TinyFaceDetectorOptions()
        ).withFaceExpressions();

        if (detections.length > 0) {
          const expressions = detections[0].expressions;
          const maxExpression = Object.keys(expressions).reduce((a, b) => expressions[a] > expressions[b] ? a : b);
          setCurrentMood(capitalize(maxExpression));
        }
      }
    }, 1000);

    // Store interval for cleanup
    videoRef.current._faceDetectionInterval = interval;
  };

  const capitalize = (str) => str.charAt(0).toUpperCase() + str.slice(1);

  // Auth functions
  const checkAuth = async () => {
    try {
      const response = await fetch('http://localhost:5000/auth/status', {
        credentials: 'include'
      });
      const data = await response.json();
      if (data.isAuthenticated) {
        setUser(data.user);
      } else {
        navigate('/login');
      }
    } catch (error) {
      console.error('Auth check failed:', error);
      navigate('/login');
    }
  };

  const handleLogout = async () => {
    try {
      setIsLoggingOut(true);
      
      // Try server logout first
      try {
        const res = await fetch('http://localhost:5000/auth/logout', {
          method: 'POST',
          credentials: 'include',
        });
        
        if (res.ok) {
          const data = await res.json();
          console.log('Server logout successful:', data.message);
        }
      } catch (serverError) {
        console.warn('Server logout failed, proceeding with client-side logout');
      }
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      // Always clear user state and redirect
      setUser(null);
      setIsLoggingOut(false);
      navigate('/login');
    }
  };

  // Chatbot functions
  const handleChatSubmit = async (e) => {
    e.preventDefault();
    if (!userInput.trim()) return;

    const userMessage = { text: userInput, sender: 'user', timestamp: new Date() };
    setChatMessages(prev => [...prev, userMessage]);
    setUserInput('');
    setIsLoading(true);

    try {
      const aiResponse = await generateAIResponse(userInput);
      const botMessage = { text: aiResponse, sender: 'bot', timestamp: new Date() };
      setTimeout(() => {
        setChatMessages(prev => [...prev, botMessage]);
        setIsLoading(false);
      }, 1000);
    } catch (error) {
      console.error('Chat error:', error);
      setIsLoading(false);
    }
  };

  const generateAIResponse = async (userInput) => {
    const input = userInput.toLowerCase();
    
    const responses = {
      anxiety: "I understand you're feeling anxious. Try the 4-7-8 breathing technique: inhale 4s, hold 7s, exhale 8s. Repeat 4 times.",
      anxious: "I understand you're feeling anxious. Try the 4-7-8 breathing technique: inhale 4s, hold 7s, exhale 8s. Repeat 4 times.",
      depress: "I'm here for you. Remember that feelings are temporary and it's okay to not be okay. Would you like to talk about what's on your mind?",
      sad: "I'm here for you. Remember that feelings are temporary and it's okay to not be okay. Would you like to talk about what's on your mind?",
      stress: "Stress can feel overwhelming. Try breaking tasks into smaller steps and remember to take regular breaks. What's causing you stress right now?",
      overwhelm: "Stress can feel overwhelming. Try breaking tasks into smaller steps and remember to take regular breaks. What's causing you stress right now?",
      exercise: "Exercise is great for mental health! Check out the Exercises section for age-based workout recommendations tailored just for you.",
      workout: "Exercise is great for mental health! Check out the Exercises section for age-based workout recommendations tailored just for you.",
      sleep: "Sleep affects mood significantly. Try maintaining consistent sleep/wake times and avoid screens 1 hour before bed.",
      angry: "Anger is a valid emotion. Try counting to 10, deep breathing, or expressing it through journaling or physical activity.",
      lonely: "You're not alone. Reach out to friends/family, join online communities, or consider talking to a professional.",
      default: "Thank you for sharing. I'm here to support you on your mental health journey. How can I help you today?"
    };

    for (const [key, response] of Object.entries(responses)) {
      if (input.includes(key)) return response;
    }
    
    return responses.default;
  };

  // Daily goals & activity
  const dailyGoals = [
    { task: 'Morning meditation', progress: 100 },
    { task: 'Mood check-in', progress: 100 },
    { task: 'Journal entry', progress: 60 },
    { task: 'Physical exercise', progress: 0 }
  ];

  const recentActivities = [
    { activity: 'Completed morning meditation', time: '8:30 AM' },
    { activity: 'Logged mood: Happy', time: '11:15 AM' },
    { activity: 'Started journal entry', time: '2:08 PM' }
  ];

  // Quick actions
  const quickActions = [
    {
      title: 'AI Assistant',
      description: 'Chat with mental health AI',
      icon: 'fas fa-robot',
      color: '#667eea',
      onClick: () => navigate('/ai_assistance')
    },
    {
      title: 'Journal',
      description: 'Write your thoughts',
      icon: 'fas fa-book',
      color: '#48bb78',
      onClick: () => navigate('/journal')
    },
    {
      title: 'Exercises',
      description: 'Workout recommendations',
      icon: 'fas fa-dumbbell',
      color: '#ed8936',
      onClick: () => navigate('/exercises')
    },
    {
      title: 'Mood Tracker',
      description: 'Track your emotions',
      icon: 'fas fa-chart-line',
      color: '#9f7aea',
      onClick: () => console.log('Mood tracker clicked')
    }
  ];

  if (!user) return (
    <div className="dashboard-loading">
      <div className="spinner"></div>
      <p>Loading your dashboard...</p>
    </div>
  );

  return (
    <div className="dashboard">
      {/* Sidebar */}
      <aside className="sidebar">
        <div className="logo">
          <i className="fas fa-brain"></i>
          <h1>MindWell</h1>
          <p>Mental Health & Wellness</p>
        </div>
        
        {/* User Profile */}
        <div className="user-profile">
          <div className="user-avatar">
            <i className="fas fa-user"></i>
          </div>
          <div className="user-info">
            <h4>{user.fullName || user.username}</h4>
            <p>Age: {user.age}</p>
          </div>
        </div>

        <nav className="sidebar-nav">
          <h3>Navigation</h3>
          <ul>
            <li className="nav-item active">
              <i className="fas fa-home"></i>
              <span>Dashboard</span>
            </li>
            <li className="nav-item" onClick={() => navigate('/journal')}>
              <i className="fas fa-book"></i>
              <span>Journal</span>
            </li>
            <li className="nav-item" onClick={() => navigate('/ai_assistance')}>
              <i className="fas fa-robot"></i>
              <span>AI Assistant</span>
            </li>
            <li className="nav-item" onClick={() => navigate('/exercises')}>
              <i className="fas fa-dumbbell"></i>
              <span>Exercises</span>
            </li>
            {/* <li className="nav-item">
              <i className="fas fa-chart-pie"></i>
              <span>Analytics</span>
            </li> */}

          </ul>
        </nav>

        <div className="daily-tip">
          <h4>💡 Daily Tip</h4>
          <p>Taking 5 minutes for deep breathing can significantly reduce stress levels and improve focus.</p>
        </div>
      </aside>

      {/* Main Content */}
      <main className="main-content">
        <header className="content-header">
          <div className="header-info">
            <h2>Welcome back, {user.fullName || user.username}! 👋</h2>
            <p className="current-date">{new Date().toLocaleDateString('en-US', { 
              weekday: 'long', 
              year: 'numeric', 
              month: 'long', 
              day: 'numeric' 
            })}</p>
            <p className="quote">"Every step towards better mental health is a victory worth celebrating."</p>
          </div>
          <div className="header-actions">
            <button 
              className="btn-logout" 
              onClick={handleLogout}
              disabled={isLoggingOut}
            >
              <i className="fas fa-sign-out-alt"></i> 
              {isLoggingOut ? 'Logging out...' : 'Logout'}
            </button>
          </div>
        </header>

        {/* Quick Actions */}
        <section className="quick-actions">
          <h3>Quick Access</h3>
          <div className="actions-grid">
            {quickActions.map((action, index) => (
              <div 
                key={index} 
                className="action-card"
                onClick={action.onClick}
                style={{ borderLeftColor: action.color }}
              >
                <div className="action-icon" style={{ color: action.color }}>
                  <i className={action.icon}></i>
                </div>
                <div className="action-content">
                  <h4>{action.title}</h4>
                  <p>{action.description}</p>
                </div>
                <div className="action-arrow">
                  <i className="fas fa-chevron-right"></i>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Stats Grid */}
        <section className="stats-grid">
          <div className="stat-card mood-card">
            <div className="stat-icon">
              <i className="fas fa-smile"></i>
            </div>
            <div className="stat-content">
              <h3>Current Mood</h3>
              <div className="stat-value">{currentMood}</div>
              <div className="stat-note">Detected via camera</div>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon">
              <i className="fas fa-fire"></i>
            </div>
            <div className="stat-content">
              <h3>Current Streak</h3>
              <div className="stat-value">7 days</div>
              <div className="stat-note">Personal best! 🎉</div>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon">
              <i className="fas fa-chart-line"></i>
            </div>
            <div className="stat-content">
              <h3>Weekly Progress</h3>
              <div className="stat-value">85%</div>
              <div className="stat-note">+1.2% from last week</div>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon">
              <i className="fas fa-clock"></i>
            </div>
            <div className="stat-content">
              <h3>Meditation Time</h3>
              <div className="stat-value">45 min</div>
              <div className="stat-note">Today's session</div>
            </div>
          </div>
        </section>

        {/* Content Grid */}
        <section className="content-grid">
          {/* Mood Detection Section */}
          <div className="mood-section">
            <h3>Real-time Mood Detection</h3>
            <div className="mood-content">
              {isCameraLoading ? (
                <div className="camera-loading">
                  <div className="spinner"></div>
                  <p>Initializing camera...</p>
                </div>
              ) : (
                <>
                  <video
                    ref={videoRef}
                    autoPlay
                    muted
                    onPlay={handleVideoPlay}
                    width="300"
                    height="225"
                    className="mood-video"
                  />
                  <div className="mood-info">
                    <div className="current-mood">
                      <strong>Detected Mood:</strong> {currentMood}
                    </div>
                    <p>{faceApiReady 
                      ? "Our AI analyzes your facial expressions to help track your emotional well-being."
                      : "Face analysis is currently unavailable."}
                    </p>
                    <button 
                      className="btn-primary"
                      onClick={() => navigate('/ai_assistance')}
                    >
                      <i className="fas fa-robot"></i>
                      Talk About Your Mood
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Daily Goals */}
          <div className="goals-section">
            <div className="section-header">
              <h3>Daily Goals</h3>
              <span className="progress-text">3/4 completed</span>
            </div>
            {dailyGoals.map((goal, i) => (
              <div key={i} className="goal-item">
                <div className="goal-info">
                  <span className="goal-text">{goal.task}</span>
                  <span className="goal-percentage">{goal.progress}%</span>
                </div>
                <div className="progress-bar">
                  <div 
                    className="progress-fill" 
                    style={{ 
                      width: `${goal.progress}%`,
                      backgroundColor: goal.progress === 100 ? '#48bb78' : goal.progress > 0 ? '#ed8936' : '#e2e8f0'
                    }}
                  ></div>
                </div>
              </div>
            ))}
            <button 
              className="btn-secondary"
              onClick={() => navigate('/exercises')}
            >
              <i className="fas fa-dumbbell"></i>
              Start Exercise Goal
            </button>
          </div>

          {/* Recent Activity */}
          <div className="activity-section">
            <div className="section-header">
              <h3>Recent Activity</h3>
              <span className="view-all">View All</span>
            </div>
            {recentActivities.map((act, i) => (
              <div key={i} className="activity-item">
                <div className="activity-dot"></div>
                <div className="activity-content">
                  <p className="activity-text">{act.activity}</p>
                  <span className="activity-time">{act.time}</span>
                </div>
              </div>
            ))}
            <div className="activity-encouragement">
              <p>Keep up the great work! Your consistency is building better mental health habits. 💪</p>
            </div>
          </div>
        </section>
      </main>

      {/* AI Chatbot Widget */}
      <div className={`chatbot-widget ${isChatOpen ? 'open' : ''}`}>
        <div className="chatbot-header" onClick={() => setIsChatOpen(!isChatOpen)}>
          <div className="chatbot-title">
            <i className="fas fa-robot"></i> 
            <span>Mental Health Assistant</span>
          </div>
          <div className="chatbot-toggle">
            {isChatOpen ? <i className="fas fa-chevron-down"></i> : <i className="fas fa-chevron-up"></i>}
          </div>
        </div>

        {isChatOpen && (
          <div className="chatbot-content">
            <div className="chat-messages" ref={chatContainerRef}>
              <div className="message bot-message">
                <div className="message-avatar">
                  <i className="fas fa-robot"></i>
                </div>
                <div className="message-content">
                  <p>Hello {user.fullName || user.username}! 👋 I'm your mental health assistant. How are you feeling today?</p>
                  <small>Just now</small>
                </div>
              </div>
              
              {chatMessages.map((m, i) => (
                <div key={i} className={`message ${m.sender}-message`}>
                  <div className="message-avatar">
                    <i className={m.sender === 'user' ? 'fas fa-user' : 'fas fa-robot'}></i>
                  </div>
                  <div className="message-content">
                    <p>{m.text}</p>
                    <small>{m.timestamp.toLocaleTimeString()}</small>
                  </div>
                </div>
              ))}
              
              {isLoading && (
                <div className="message bot-message">
                  <div className="message-avatar">
                    <i className="fas fa-robot"></i>
                  </div>
                  <div className="message-content">
                    <div className="typing-indicator">
                      <span></span>
                      <span></span>
                      <span></span>
                    </div>
                  </div>
                </div>
              )}
            </div>
            
            <form className="chat-input-form" onSubmit={handleChatSubmit}>
              <input 
                type="text" 
                value={userInput} 
                onChange={e => setUserInput(e.target.value)} 
                placeholder="How are you feeling today?" 
                disabled={isLoading}
              />
              <button type="submit" disabled={isLoading || !userInput.trim()}>
                <i className="fas fa-paper-plane"></i>
              </button>
            </form>
            
            <div className="chat-suggestions">
              <span>Quick suggestions:</span>
              <button onClick={() => setUserInput("I'm feeling anxious today")}>Anxious</button>
              <button onClick={() => setUserInput("I need exercise recommendations")}>Exercise</button>
              <button onClick={() => setUserInput("I'm feeling stressed")}>Stressed</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;