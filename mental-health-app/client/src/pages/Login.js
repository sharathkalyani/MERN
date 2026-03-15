import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import './Auth.css';

const Login = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    username: '',
    password: ''
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [rememberMe, setRememberMe] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      const response = await fetch('http://localhost:5000/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include', // Important for sessions
        body: JSON.stringify({
          username: formData.username,
          password: formData.password
        })
      });

      const data = await response.json();

      if (response.ok) {
        console.log('✅ Login successful');
        navigate('/dashboard');
      } else {
        setError(data.error || 'Login failed');
      }
    } catch (error) {
      console.error('❌ Login error:', error);
      setError('Network error. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleBackToHome = () => {
    navigate('/');
  };

  // Check if user is already logged in
  useEffect(() => {
    checkAuthStatus();
  }, []);

  const checkAuthStatus = async () => {
    try {
      const response = await fetch('http://localhost:5000/auth/status', {
        credentials: 'include'
      });
      const data = await response.json();
      
      if (data.isAuthenticated) {
        navigate('/dashboard');
      }
    } catch (error) {
      console.log('Not authenticated');
    }
  };

  return (
    <div className="auth-page">
      {/* Header */}
      <header className="auth-header">
        <div className="container">
          <div className="nav-wrapper">
            <button className="back-button" onClick={handleBackToHome}>
              <i className="fas fa-arrow-left"></i>
              Back to Home
            </button>
            <Link className="logo" to="/">
              <i className="fas fa-brain"></i>
              MindWell
            </Link>
          </div>
        </div>
      </header>

      {/* Login Section */}
      <section className="auth-section">
        <div className="container">
          <div className="auth-wrapper">
            <div className="auth-card">
              <div className="auth-header">
                <h2>Welcome Back</h2>
                <p>Sign in to continue your mental health journey</p>
              </div>

              {error && (
                <div className="error-message">
                  <i className="fas fa-exclamation-circle"></i>
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit} className="auth-form">
                <div className="form-group">
                  <label htmlFor="username">Username or Email *</label>
                  <input
                    type="text"
                    id="username"
                    name="username"
                    value={formData.username}
                    onChange={handleChange}
                    required
                    placeholder="Enter your username or email"
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="password">Password *</label>
                  <input
                    type="password"
                    id="password"
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    required
                    placeholder="Enter your password"
                  />
                </div>

                <div className="form-options">
                  <label className="checkbox-label">
                    <input
                      type="checkbox"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                    />
                    <span className="checkmark"></span>
                    Remember me
                  </label>
                  <Link to="/forgot-password" className="forgot-password">
                    Forgot password?
                  </Link>
                </div>

                <button 
                  type="submit" 
                  className={`btn btn-primary ${isLoading ? 'loading' : ''}`}
                  disabled={isLoading}
                >
                  {isLoading ? (
                    <>
                      <div className="spinner"></div>
                      Signing In...
                    </>
                  ) : (
                    'Sign In'
                  )}
                </button>
              </form>

              <div className="auth-footer">
                <p>
                  Don't have an account? <Link to="/register">Create one here</Link>
                </p>
              </div>

              <div className="demo-accounts">
                <h4>Demo Accounts (Test Data):</h4>
                <div className="demo-account">
                  <strong>Username:</strong> demo_user <strong>Password:</strong> demo123
                </div>
                <div className="demo-account">
                  <strong>Email:</strong> demo@mindwell.com <strong>Password:</strong> demo123
                </div>
                <div className="demo-note">
                  <small>You can register with any email and password to create your own account</small>
                </div>
              </div>
            </div>

            <div className="auth-hero">
              <div className="hero-content">
                <div className="hero-icon">
                  <i className="fas fa-sign-in-alt"></i>
                </div>
                <h3>Continue Your Wellness Journey</h3>
                <p>Access your personalized dashboard with mental health support and exercise recommendations tailored to your age.</p>
                
                <div className="feature-highlights">
                  <div className="feature">
                    <i className="fas fa-robot"></i>
                    <span>AI Mental Health Assistant</span>
                  </div>
                  <div className="feature">
                    <i className="fas fa-book"></i>
                    <span>Personal Journal</span>
                  </div>
                  <div className="feature">
                    <i className="fas fa-running"></i>
                    <span>Exercise Tracking</span>
                  </div>
                  <div className="feature">
                    <i className="fas fa-chart-bar"></i>
                    <span>Progress Analytics</span>
                  </div>
                </div>

                <div className="login-benefits">
                  <h4>What's waiting for you:</h4>
                  <div className="benefit-list">
                    <div className="benefit-item">
                      <i className="fas fa-comments"></i>
                      <div>
                        <strong>24/7 AI Support</strong>
                        <span>Chat anytime with our mental health assistant</span>
                      </div>
                    </div>
                    <div className="benefit-item">
                      <i className="fas fa-dumbbell"></i>
                      <div>
                        <strong>Personalized Exercises</strong>
                        <span>Workouts tailored to your age and fitness level</span>
                      </div>
                    </div>
                    <div className="benefit-item">
                      <i className="fas fa-chart-line"></i>
                      <div>
                        <strong>Progress Tracking</strong>
                        <span>Monitor your mental and physical health journey</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Login;