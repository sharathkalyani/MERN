import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import './Exercises.css';

const Exercises = () => {
  const navigate = useNavigate();
  const [recommendations, setRecommendations] = useState([]);
  const [exerciseHistory, setExerciseHistory] = useState([]);
  const [stats, setStats] = useState({
    totalExercises: 0,
    totalDuration: 0,
    totalCalories: 0,
    averageDuration: 0
  });
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('recommendations');
  const [showLogForm, setShowLogForm] = useState(false);
  const [logForm, setLogForm] = useState({
    exerciseType: '',
    duration: '',
    intensity: 'medium',
    notes: ''
  });
  const [formError, setFormError] = useState('');
  const [activeWorkout, setActiveWorkout] = useState(null);
  const [workoutTimer, setWorkoutTimer] = useState(0);
  const [isWorkoutActive, setIsWorkoutActive] = useState(false);
  const [workoutSteps, setWorkoutSteps] = useState([]);
  const [currentStep, setCurrentStep] = useState(0);
  const [speechEnabled, setSpeechEnabled] = useState(false);
  const [syncStatus, setSyncStatus] = useState('synced');

  // Backend API base URL
  const API_BASE = 'http://localhost:5000';

  // Test backend connection on component mount
  useEffect(() => {
    testBackendConnection();
    loadExerciseHistory();
    loadRecommendations();
    
    if ('speechSynthesis' in window) {
      setSpeechEnabled(true);
    }
  }, []);

  // Timer effect for active workout
  useEffect(() => {
    let interval;
    if (isWorkoutActive) {
      interval = setInterval(() => {
        setWorkoutTimer(prev => prev + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isWorkoutActive]);

  // Test backend connection
  const testBackendConnection = async () => {
    try {
      const response = await fetch(`${API_BASE}/`, {
        credentials: 'include'
      });
      if (response.ok) {
        console.log('✅ Backend connection successful');
        setSyncStatus('synced');
      } else {
        throw new Error('Backend not responding');
      }
    } catch (error) {
      console.error('❌ Backend connection failed:', error);
      setSyncStatus('error');
    }
  };

  // Load exercise history from MongoDB
  const loadExerciseHistory = async () => {
    try {
      setLoading(true);
      console.log('🔄 Loading exercise history from MongoDB...');
      
      const response = await fetch(`${API_BASE}/api/exercises/history`, {
        method: 'GET',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        },
      });
      
      if (response.ok) {
        const data = await response.json();
        console.log('✅ Exercise history loaded from MongoDB:', data.exercises.length, 'exercises');
        
        setExerciseHistory(data.exercises);
        setStats(data.stats);
        setSyncStatus('synced');
        
        // Clear localStorage since we're using MongoDB
        localStorage.removeItem('exerciseHistory');
        localStorage.removeItem('exerciseStats');
        
      } else {
        const errorData = await response.json();
        throw new Error(errorData.error || `HTTP ${response.status}`);
      }
    } catch (error) {
      console.error('❌ Error loading exercise history from MongoDB:', error);
      setSyncStatus('error');
      alert('Failed to load exercise history from server. Please make sure the backend is running.');
    } finally {
      setLoading(false);
    }
  };

  // Load age-based recommendations from MongoDB
  const loadRecommendations = async () => {
    try {
      console.log('🔄 Loading recommendations...');
      
      const response = await fetch(`${API_BASE}/api/exercises/recommendations`, {
        method: 'GET',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        },
      });
      
      if (response.ok) {
        const data = await response.json();
        console.log('✅ Recommendations loaded for age group:', data.ageGroup);
        setRecommendations(data.recommendations);
      } else {
        throw new Error('Failed to load recommendations from server');
      }
    } catch (error) {
      console.error('❌ Error loading recommendations:', error);
      // Use fallback recommendations if server fails
      setRecommendations(getDefaultRecommendations());
    }
  };

  // Default recommendations (fallback only)
  const getDefaultRecommendations = () => [
    {
      type: 'Cardio Training',
      description: 'Running, Cycling, or Brisk Walking',
      duration: '30-45 minutes',
      frequency: '4-5 times/week',
      benefits: 'Improves heart health and boosts mood',
      intensity: 'medium',
      steps: [
        'Warm up: 5 minutes of light walking or jogging',
        'Main set: 20-30 minutes of steady pace cardio',
        'Intervals: Alternate between high and moderate intensity (optional)',
        'Cool down: 5 minutes of slow walking and stretching'
      ]
    },
    {
      type: 'Strength Training',
      description: 'Bodyweight exercises or Light weights',
      duration: '30-40 minutes',
      frequency: '3 times/week',
      benefits: 'Builds muscle and improves metabolism',
      intensity: 'medium',
      steps: [
        'Warm up: 5 minutes of dynamic stretching',
        'Upper body: Push-ups, pull-ups, or dumbbell presses',
        'Lower body: Squats, lunges, or leg presses',
        'Core: Planks, crunches, or Russian twists',
        'Cool down: 5 minutes of static stretching'
      ]
    }
  ];

  const speakText = (text) => {
    if (!speechEnabled) return;
    
    const speech = new SpeechSynthesisUtterance();
    speech.text = text;
    speech.rate = 0.9;
    speech.pitch = 1;
    speech.volume = 1;
    
    window.speechSynthesis.speak(speech);
  };

  const handleStartExercise = (recommendation) => {
    setActiveWorkout(recommendation);
    setWorkoutSteps(recommendation.steps || []);
    setCurrentStep(0);
    setWorkoutTimer(0);
    setIsWorkoutActive(true);
    
    if (speechEnabled) {
      speakText(`Starting ${recommendation.type}. ${recommendation.steps[0]}`);
    }
  };

  const handleNextStep = () => {
    if (currentStep < workoutSteps.length - 1) {
      setCurrentStep(prev => prev + 1);
      if (speechEnabled) {
        speakText(workoutSteps[currentStep + 1]);
      }
    }
  };

  const handlePreviousStep = () => {
    if (currentStep > 0) {
      setCurrentStep(prev => prev - 1);
      if (speechEnabled) {
        speakText(workoutSteps[currentStep - 1]);
      }
    }
  };

  const handleEndWorkout = async () => {
    const actualDuration = Math.max(Math.round(workoutTimer / 60), 1);
    
    try {
      setSyncStatus('syncing');
      
      console.log('💪 Saving workout to MongoDB...');
      const response = await fetch(`${API_BASE}/api/exercises/log`, {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          exerciseType: activeWorkout.type,
          duration: actualDuration,
          intensity: activeWorkout.intensity,
          notes: `Completed guided workout: ${activeWorkout.type}. Followed ${workoutSteps.length} steps. Total time: ${formatTime(workoutTimer)}`
        })
      });

      if (response.ok) {
        const data = await response.json();
        console.log('✅ Workout saved to MongoDB:', data);
        
        // Reload history to get fresh data from MongoDB
        await loadExerciseHistory();
        
        alert(`✅ ${activeWorkout.type} completed and saved to database! ${actualDuration} minutes exercised.`);
        
      } else {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to save to database');
      }
    } catch (error) {
      console.error('❌ Error saving workout to MongoDB:', error);
      setSyncStatus('error');
      alert(`❌ Failed to save workout to database: ${error.message}`);
    }

    // Reset workout state
    setIsWorkoutActive(false);
    setActiveWorkout(null);
    
    if (speechEnabled) {
      speakText(`Workout completed! Great job!`);
    }
  };

  const handleLogExercise = async (e) => {
    e.preventDefault();
    setFormError('');

    // Validation
    if (!logForm.exerciseType.trim()) {
      setFormError('Exercise type is required');
      return;
    }

    if (!logForm.duration || parseInt(logForm.duration) <= 0) {
      setFormError('Please enter a valid duration (minimum 1 minute)');
      return;
    }

    if (parseInt(logForm.duration) > 300) {
      setFormError('Duration cannot exceed 300 minutes');
      return;
    }

    try {
      setSyncStatus('syncing');
      setLoading(true);
      
      console.log('📝 Logging exercise to MongoDB...');
      const response = await fetch(`${API_BASE}/api/exercises/log`, {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          exerciseType: logForm.exerciseType.trim(),
          duration: parseInt(logForm.duration),
          intensity: logForm.intensity,
          notes: logForm.notes.trim()
        })
      });

      if (response.ok) {
        const data = await response.json();
        console.log('✅ Exercise saved to MongoDB:', data);
        
        // Reload history to get fresh data from MongoDB
        await loadExerciseHistory();
        
        alert(`✅ ${logForm.exerciseType} logged successfully in database! ${data.exercise.caloriesBurned} calories burned.`);
        
      } else {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to save to database');
      }
    } catch (error) {
      console.error('❌ Error saving exercise to MongoDB:', error);
      setSyncStatus('error');
      alert(`❌ Failed to save exercise to database: ${error.message}`);
    } finally {
      setLoading(false);
    }

    // Reset form and close modal
    setShowLogForm(false);
    setLogForm({
      exerciseType: '',
      duration: '',
      intensity: 'medium',
      notes: ''
    });
  };

  const calculateCaloriesBurned = (duration, intensity) => {
    const baseCaloriesPerMinute = 5;
    let intensityMultiplier = 1;
    
    if (intensity === 'low') intensityMultiplier = 0.7;
    if (intensity === 'medium') intensityMultiplier = 1;
    if (intensity === 'high') intensityMultiplier = 1.5;
    
    return Math.round(duration * baseCaloriesPerMinute * intensityMultiplier);
  };

  const handleInputChange = (e) => {
    setFormError('');
    setLogForm({
      ...logForm,
      [e.target.name]: e.target.value
    });
  };

  const getIntensityColor = (intensity) => {
    switch (intensity) {
      case 'low': return '#48bb78';
      case 'medium': return '#ed8936';
      case 'high': return '#f56565';
      default: return '#a0aec0';
    }
  };

  const getIntensityIcon = (intensity) => {
    switch (intensity) {
      case 'low': return 'fas fa-walking';
      case 'medium': return 'fas fa-running';
      case 'high': return 'fas fa-fire';
      default: return 'fas fa-dumbbell';
    }
  };

  const closeModal = () => {
    setShowLogForm(false);
    setFormError('');
    setLogForm({
      exerciseType: '',
      duration: '',
      intensity: 'medium',
      notes: ''
    });
  };

  const clearAllData = async () => {
    if (window.confirm('Are you sure you want to clear all exercise data from the database? This action cannot be undone.')) {
      try {
        setSyncStatus('syncing');
        setLoading(true);
        
        // Note: You would need to implement a backend endpoint to clear user's exercise data
        // For now, we'll show a message
        alert('Database clear functionality would be implemented here. Currently, data remains in MongoDB.');
        
        // For demo purposes, reload empty data
        setExerciseHistory([]);
        setStats({
          totalExercises: 0,
          totalDuration: 0,
          totalCalories: 0,
          averageDuration: 0
        });
        
        setSyncStatus('synced');
        
      } catch (error) {
        console.error('Error clearing data:', error);
        setSyncStatus('error');
        alert('Error clearing data. Please try again.');
      } finally {
        setLoading(false);
      }
    }
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const syncWithServer = async () => {
    try {
      setSyncStatus('syncing');
      await loadExerciseHistory();
      setSyncStatus('synced');
      alert('✅ Data synced successfully with MongoDB!');
    } catch (error) {
      setSyncStatus('error');
      alert('❌ Failed to sync with MongoDB database.');
    }
  };

  const getSyncStatusIcon = () => {
    switch (syncStatus) {
      case 'synced': return 'fas fa-check-circle';
      case 'syncing': return 'fas fa-sync fa-spin';
      case 'error': return 'fas fa-exclamation-triangle';
      default: return 'fas fa-cloud';
    }
  };

  const getSyncStatusColor = () => {
    switch (syncStatus) {
      case 'synced': return '#48bb78';
      case 'syncing': return '#ed8936';
      case 'error': return '#f56565';
      default: return '#a0aec0';
    }
  };

  return (
    <div className="exercises-container">
      {/* Active Workout Overlay */}
      {activeWorkout && (
        <div className="workout-guide-overlay">
          <div className="workout-guide">
            <div className="workout-header">
              <h2>🏃‍♂️ {activeWorkout.type}</h2>
              <div className="workout-timer">
                <i className="fas fa-clock"></i>
                {formatTime(workoutTimer)}
              </div>
            </div>
            
            <div className="workout-progress">
              <div className="progress-bar">
                <div 
                  className="progress-fill"
                  style={{ width: `${((currentStep + 1) / workoutSteps.length) * 100}%` }}
                ></div>
              </div>
              <span>Step {currentStep + 1} of {workoutSteps.length}</span>
            </div>
            
            <div className="workout-step">
              <h3>Current Step:</h3>
              <p>{workoutSteps[currentStep]}</p>
            </div>
            
            <div className="workout-controls">
              <button 
                className="btn btn-secondary"
                onClick={handlePreviousStep}
                disabled={currentStep === 0}
              >
                <i className="fas fa-arrow-left"></i>
                Previous
              </button>
              
              {currentStep < workoutSteps.length - 1 ? (
                <button 
                  className="btn btn-primary"
                  onClick={handleNextStep}
                >
                  Next Step
                  <i className="fas fa-arrow-right"></i>
                </button>
              ) : (
                <button 
                  className="btn btn-success"
                  onClick={handleEndWorkout}
                >
                  <i className="fas fa-flag-checkered"></i>
                  Finish Workout
                </button>
              )}
            </div>
            
            <div className="workout-actions">
              <button 
                className="btn btn-cancel"
                onClick={() => {
                  setIsWorkoutActive(false);
                  setActiveWorkout(null);
                  if (speechEnabled) {
                    window.speechSynthesis.cancel();
                  }
                }}
              >
                <i className="fas fa-times"></i>
                Cancel Workout
              </button>
              
              {speechEnabled && (
                <button 
                  className="btn btn-speech"
                  onClick={() => speakText(workoutSteps[currentStep])}
                >
                  <i className="fas fa-volume-up"></i>
                  Repeat Instruction
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      <header className="exercises-header">
        <div className="header-content">
          <div className="header-left">
            <h1>💪 Exercise & Fitness</h1>
            <p>Track your workouts and get personalized recommendations</p>
            <div className="database-info">
              <small>
                <i className="fas fa-database"></i>
                Data stored in MongoDB
              </small>
            </div>
          </div>
          <div className="header-actions">
            <div className="sync-status">
              <i 
                className={getSyncStatusIcon()} 
                style={{ color: getSyncStatusColor() }}
                title={syncStatus === 'synced' ? 'Connected to MongoDB' : syncStatus === 'syncing' ? 'Syncing...' : 'Database connection error'}
              ></i>
            </div>
            
            <button 
              className="btn btn-secondary"
              onClick={() => navigate('/dashboard')}
            >
              <i className="fas fa-arrow-left"></i>
              Dashboard
            </button>
          </div>
        </div>
      </header>

      {/* Stats Overview */}
      <div className="stats-overview">
        <div className="stat-card">
          <div className="stat-icon" style={{background: '#667eea'}}>
            <i className="fas fa-dumbbell"></i>
          </div>
          <div className="stat-info">
            <h3>{stats.totalExercises}</h3>
            <p>Total Exercises</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{background: '#48bb78'}}>
            <i className="fas fa-clock"></i>
          </div>
          <div className="stat-info">
            <h3>{stats.totalDuration}</h3>
            <p>Total Minutes</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{background: '#ed8936'}}>
            <i className="fas fa-fire"></i>
          </div>
          <div className="stat-info">
            <h3>{stats.totalCalories}</h3>
            <p>Calories Burned</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{background: '#9f7aea'}}>
            <i className="fas fa-chart-line"></i>
          </div>
          <div className="stat-info">
            <h3>{stats.averageDuration}</h3>
            <p>Avg. Minutes</p>
          </div>
        </div>
      </div>

      {/* Connection Status */}
      {syncStatus === 'error' && (
        <div className="sync-alert">
          <div className="alert-content">
            <i className="fas fa-exclamation-triangle"></i>
            <span>Cannot connect to MongoDB database.</span>
            <button className="btn btn-sm btn-primary" onClick={syncWithServer}>
              <i className="fas fa-sync"></i>
              Retry Connection
            </button>
          </div>
        </div>
      )}

      {/* Tabs */}
      <div className="tabs">
        <button 
          className={`tab ${activeTab === 'recommendations' ? 'active' : ''}`}
          onClick={() => setActiveTab('recommendations')}
        >
          <i className="fas fa-lightbulb"></i>
          Workout Ideas
        </button>
        <button 
          className={`tab ${activeTab === 'history' ? 'active' : ''}`}
          onClick={() => setActiveTab('history')}
        >
          <i className="fas fa-history"></i>
          My Workouts
          {exerciseHistory.length > 0 && (
            <span className="tab-badge">{exerciseHistory.length}</span>
          )}
        </button>
      </div>

      {/* Loading State */}
      {loading && (
        <div className="loading-state">
          <i className="fas fa-spinner fa-spin"></i>
          <p>Loading your exercise data from database...</p>
        </div>
      )}

      {/* Content */}
      <div className="exercises-content">
        {activeTab === 'recommendations' && !loading && (
          <div className="recommendations-grid">
            {recommendations.map((rec, index) => (
              <div key={index} className="recommendation-card">
                <div className="rec-header">
                  <div className="rec-title">
                    <i className={getIntensityIcon(rec.intensity)} style={{color: getIntensityColor(rec.intensity)}}></i>
                    <h3>{rec.type}</h3>
                  </div>
                  <span 
                    className="intensity-badge"
                    style={{ backgroundColor: getIntensityColor(rec.intensity) }}
                  >
                    {rec.intensity}
                  </span>
                </div>
                <p className="rec-description">{rec.description}</p>
                <div className="rec-details">
                  <div className="detail">
                    <i className="fas fa-clock"></i>
                    <span>{rec.duration}</span>
                  </div>
                  <div className="detail">
                    <i className="fas fa-calendar"></i>
                    <span>{rec.frequency}</span>
                  </div>
                </div>
                <p className="rec-benefits">
                  <strong>Benefits:</strong> {rec.benefits}
                </p>
                <div className="workout-steps-preview">
                  <strong>Workout Steps:</strong>
                  <ul>
                    {rec.steps.slice(0, 2).map((step, i) => (
                      <li key={i}>• {step}</li>
                    ))}
                    {rec.steps.length > 2 && <li>• ...and {rec.steps.length - 2} more steps</li>}
                  </ul>
                </div>
                <button 
                  className="btn btn-primary btn-sm"
                  onClick={() => handleStartExercise(rec)}
                  disabled={isWorkoutActive}
                >
                  <i className="fas fa-play"></i>
                  Start Guided Workout
                </button>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'history' && !loading && (
          <div className="history-section">
            <div className="history-header">
              <h3>My Exercise History</h3>
              <div className="history-actions">
                <button 
                  className="btn btn-secondary btn-sm"
                  onClick={syncWithServer}
                  disabled={syncStatus === 'syncing'}
                >
                  <i className="fas fa-sync"></i>
                  {syncStatus === 'syncing' ? 'Syncing...' : 'Refresh'}
                </button>
                {exerciseHistory.length > 0 && (
                  <button 
                    className="btn btn-clear btn-sm"
                    onClick={clearAllData}
                  >
                    <i className="fas fa-trash"></i>
                    Clear All
                  </button>
                )}
              </div>
            </div>
            
            {exerciseHistory.length > 0 ? (
              <div className="history-list">
                {exerciseHistory.map((exercise, index) => (
                  <div key={exercise._id || index} className="history-card">
                    <div className="history-main">
                      <div className="exercise-info">
                        <h4>{exercise.exerciseType}</h4>
                        <div className="exercise-meta">
                          <span className="duration">
                            <i className="fas fa-clock"></i>
                            {exercise.duration} min
                          </span>
                          <span 
                            className="intensity-badge"
                            style={{ backgroundColor: getIntensityColor(exercise.intensity) }}
                          >
                            <i className={getIntensityIcon(exercise.intensity)}></i>
                            {exercise.intensity}
                          </span>
                        </div>
                      </div>
                      <div className="calories-burned">
                        <i className="fas fa-fire"></i>
                        {exercise.caloriesBurned} cal
                      </div>
                    </div>
                    
                    <div className="history-details">
                      <span className="exercise-date">
                        <i className="fas fa-calendar"></i>
                        {new Date(exercise.createdAt).toLocaleDateString('en-US', {
                          weekday: 'short',
                          year: 'numeric',
                          month: 'short',
                          day: 'numeric'
                        })}
                      </span>
                    </div>
                    
                    {exercise.notes && (
                      <p className="exercise-notes">
                        <i className="fas fa-sticky-note"></i>
                        {exercise.notes}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="no-data">
                <i className="fas fa-dumbbell"></i>
                <h3>No workouts recorded yet</h3>
                <p>Start logging your exercises to track your fitness journey!</p>
                <button 
                  className="btn btn-primary"
                  onClick={() => setShowLogForm(true)}
                >
                  <i className="fas fa-plus"></i>
                  Log Your First Workout
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Log Exercise Modal */}
      {showLogForm && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>🏋️ Log New Exercise</h3>
              <button 
                className="close-btn"
                onClick={closeModal}
              >
                <i className="fas fa-times"></i>
              </button>
            </div>
            
            <form onSubmit={handleLogExercise} className="modal-form">
              {formError && (
                <div className="form-error">
                  <i className="fas fa-exclamation-circle"></i>
                  {formError}
                </div>
              )}
              
              <div className="form-group">
                <label htmlFor="exerciseType">
                  <i className="fas fa-running"></i>
                  Exercise Type *
                </label>
                <input
                  type="text"
                  id="exerciseType"
                  name="exerciseType"
                  value={logForm.exerciseType}
                  onChange={handleInputChange}
                  placeholder="e.g., Running, Yoga, Weight Lifting"
                  required
                />
              </div>
              
              <div className="form-group">
                <label htmlFor="duration">
                  <i className="fas fa-clock"></i>
                  Duration (minutes) *
                </label>
                <input
                  type="number"
                  id="duration"
                  name="duration"
                  value={logForm.duration}
                  onChange={handleInputChange}
                  placeholder="e.g., 30"
                  min="1"
                  max="300"
                  required
                />
              </div>
              
              <div className="form-group">
                <label htmlFor="intensity">
                  <i className="fas fa-bolt"></i>
                  Intensity
                </label>
                <select
                  id="intensity"
                  name="intensity"
                  value={logForm.intensity}
                  onChange={handleInputChange}
                >
                  <option value="low">Low Intensity</option>
                  <option value="medium">Medium Intensity</option>
                  <option value="high">High Intensity</option>
                </select>
              </div>
              
              <div className="form-group">
                <label htmlFor="notes">
                  <i className="fas fa-sticky-note"></i>
                  Notes (optional)
                </label>
                <textarea
                  id="notes"
                  name="notes"
                  value={logForm.notes}
                  onChange={handleInputChange}
                  placeholder="How did it feel? Any achievements?"
                  rows="3"
                />
              </div>
              
              <div className="form-actions">
                <button type="button" className="btn btn-secondary" onClick={closeModal}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={loading}>
                  <i className="fas fa-save"></i>
                  {loading ? 'Saving to Database...' : 'Save to Database'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Exercises;