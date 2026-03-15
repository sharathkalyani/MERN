// src/pages/Journal.js
import React, { useEffect, useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import './Journal.css';
import 'bootstrap/dist/css/bootstrap.min.css';

const API_BASE = 'http://localhost:5000';

const Journal = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [entries, setEntries] = useState([]);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [tags, setTags] = useState('');
  const [currentMood, setCurrentMood] = useState('neutral');
  const [loadingEntries, setLoadingEntries] = useState(true);
  const [saving, setSaving] = useState(false);
  const videoRef = useRef(null);
  const canvasRef = useRef(null);

  useEffect(() => {
    const init = async () => {
      try {
        const res = await fetch(`${API_BASE}/auth/status`, { credentials: 'include' });
        const data = await res.json();
        if (!data.isAuthenticated) return navigate('/login');
        setUser(data.user);

        await loadEntries();
        startWebcam();
      } catch (err) {
        console.error('Auth check failed', err);
        navigate('/login');
      }
    };
    init();
    
    return () => {
      if (videoRef.current && videoRef.current.srcObject) {
        videoRef.current.srcObject.getTracks().forEach(t => t.stop());
      }
      if (startWebcam._intervalId) {
        clearInterval(startWebcam._intervalId);
      }
    };
  }, [navigate]);

  const loadEntries = async () => {
    setLoadingEntries(true);
    try {
      const res = await fetch(`${API_BASE}/api/journal`, { credentials: 'include' });
      if (!res.ok) {
        console.error('Failed to fetch entries', await res.text());
        setEntries([]);
        return;
      }
      const data = await res.json();
      setEntries(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('Failed to fetch entries', err);
      setEntries([]);
    } finally {
      setLoadingEntries(false);
    }
  };

  const startWebcam = async () => {
    try {
      if (!navigator.mediaDevices?.getUserMedia) return;
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      if (videoRef.current) videoRef.current.srcObject = stream;

      const id = setInterval(async () => {
        if (!canvasRef.current || !videoRef.current) return;
        const canvas = canvasRef.current;
        const ctx = canvas.getContext('2d');
        canvas.width = 160;
        canvas.height = 160;
        ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
        const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/jpeg', 0.7));
        if (!blob) return;

        const fd = new FormData();
        fd.append('frame', blob, 'frame.jpg');

        try {
          const res = await fetch(`${API_BASE}/api/mood/predict`, {
            method: 'POST',
            body: fd,
            credentials: 'include'
          });
          if (!res.ok) return;
          const d = await res.json();
          if (d.mood) setCurrentMood(d.mood);
        } catch (err) {
          // Silent fail for mood detection
        }
      }, 3000);

      startWebcam._intervalId = id;
    } catch (err) {
      console.error('Webcam start failed', err);
    }
  };

  const handleSave = async () => {
    if (!title.trim() || !description.trim()) return;
    setSaving(true);
    try {
      const payload = {
        title: title.trim(),
        description: description.trim(),
        tags: tags ? tags.split(',').map(t => t.trim()).filter(Boolean) : []
      };
      const res = await fetch(`${API_BASE}/api/journal`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(payload)
      });
      if (!res.ok) {
        const text = await res.text();
        console.error('Save failed', text);
        return;
      }
      const saved = await res.json();
      setEntries(prev => [saved, ...prev]);
      setTitle('');
      setDescription('');
      setTags('');
    } catch (err) {
      console.error('Failed to save entry', err);
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    setTitle('');
    setDescription('');
    setTags('');
  };

  const getMoodIcon = (mood) => {
    const icons = {
      happy: '😊',
      neutral: '😐',
      sad: '😔',
      angry: '😠',
      excited: '😃'
    };
    return icons[mood] || '😐';
  };

  return (
    <div className="journal-page">
      <div className="journal-container">
        {/* Header */}
        <div className="journal-header">
          <h2>MindWell Journal</h2>
          <p className="subtitle">Capture your thoughts, track your mood, and reflect on your journey</p>
        </div>

        {/* Main Content */}
        <div className="journal-content">
          {/* Entry Form */}
          <div className="entry-form-container fade-in">
            <div className="form-header">
            </div>

            <div className="form-group">
              <input 
                className="form-control title-input" 
                placeholder="What's on your mind today?" 
                value={title} 
                onChange={e => setTitle(e.target.value)}
              />
            </div>

            <div className="form-group">
              <textarea 
                className="form-control description-textarea" 
                placeholder="Express your thoughts freely... ✨" 
                value={description} 
                onChange={e => setDescription(e.target.value)} 
                rows={6} 
              />
            </div>

            <div className="form-group">
              <input 
                className="form-control tags-input" 
                placeholder="Add tags (mindfulness, gratitude, goals...)" 
                value={tags} 
                onChange={e => setTags(e.target.value)} 
              />
            </div>

            <div className="form-actions">
              <button className="btn btn-primary" onClick={handleSave} disabled={saving}>
                <i className={`fas ${saving ? 'fa-spinner fa-spin' : 'fa-save'}`}></i>
                {saving ? 'Saving...' : 'Save Entry'}
              </button>
              <button className="btn btn-secondary" onClick={handleCancel}>
                <i className="fas fa-times"></i>
                Clear
              </button>
            </div>

            {/* Hidden webcam elements */}
            <div className="webcam-elements">
              <video ref={videoRef} autoPlay muted playsInline />
              <canvas ref={canvasRef} />
            </div>
          </div>

          {/* Entries List */}
          <div className="entries-container slide-in">
            <div className="entries-header">
              <h4>
                <i className="fas fa-history"></i>
                Your Journal Entries
              </h4>
              <span className="entries-count">{entries.length} entries</span>
            </div>

            {loadingEntries ? (
              <div className="loading-state">
                <div className="spinner-border" role="status">
                  <span className="visually-hidden">Loading...</span>
                </div>
                <p>Loading your memories...</p>
              </div>
            ) : entries.length === 0 ? (
              <div className="empty-state">
                <i className="fas fa-book-open"></i>
                <h5>No entries yet</h5>
                <p>Start writing your first journal entry above!</p>
              </div>
            ) : (
              entries.map(entry => (
                <div className="entry-card fade-in" key={entry._id}>
                  <div className="entry-header">
                    <h5 className="entry-title">{entry.title}</h5>
                    <span className="entry-date">
                      <i className="fas fa-clock"></i>
                      {new Date(entry.createdAt).toLocaleString()}
                    </span>
                  </div>
                  
                  
                  <p className="entry-description">{entry.description}</p>
                  
                  {entry.tags && entry.tags.length > 0 && (
                    <div className="entry-tags">
                      {entry.tags.map((tag, i) => (
                        <span key={i} className="tag-badge">
                          <i className="fas fa-tag"></i>
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Journal;