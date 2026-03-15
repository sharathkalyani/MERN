import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import './Auth.css';

const Register = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
    age: '',
    fullName: ''
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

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

    // Validation
    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters long');
      return;
    }

    if (formData.age < 13 || formData.age > 120) {
      setError('Age must be between 13 and 120');
      return;
    }

    setIsLoading(true);

    try {
      const response = await fetch('http://localhost:5000/auth/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include', // Important for sessions
        body: JSON.stringify({
          username: formData.username,
          email: formData.email,
          password: formData.password,
          age: parseInt(formData.age),
          fullName: formData.fullName
        })
      });

      const data = await response.json();

      if (response.ok) {
        console.log('✅ Registration successful');
        // Redirect to dashboard after successful registration
        navigate('/dashboard');
      } else {
        setError(data.error || 'Registration failed');
      }
    } catch (error) {
      console.error('❌ Registration error:', error);
      setError('Network error. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleBackToHome = () => {
    navigate('/');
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

      {/* Registration Section */}
      <section className="auth-section">
        <div className="container">
          <div className="auth-wrapper">
            <div className="auth-card">
              <div className="auth-header">
                <h2>Create Your Account</h2>
                <p>Join MindWell and start your mental health journey</p>
              </div>

              {error && (
                <div className="error-message">
                  <i className="fas fa-exclamation-circle"></i>
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit} className="auth-form">
                <div className="form-row">
                  <div className="form-group">
                    <label htmlFor="fullName">Full Name *</label>
                    <input
                      type="text"
                      id="fullName"
                      name="fullName"
                      value={formData.fullName}
                      onChange={handleChange}
                      required
                      placeholder="Enter your full name"
                    />
                  </div>

                  <div className="form-group">
                    <label htmlFor="age">Age *</label>
                    <input
                      type="number"
                      id="age"
                      name="age"
                      value={formData.age}
                      onChange={handleChange}
                      required
                      min="13"
                      max="120"
                      placeholder="Your age"
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label htmlFor="username">Username *</label>
                  <input
                    type="text"
                    id="username"
                    name="username"
                    value={formData.username}
                    onChange={handleChange}
                    required
                    placeholder="Choose a username"
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="email">Email Address *</label>
                  <input
                    type="email"
                    id="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    required
                    placeholder="Enter your email"
                  />
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label htmlFor="password">Password *</label>
                    <input
                      type="password"
                      id="password"
                      name="password"
                      value={formData.password}
                      onChange={handleChange}
                      required
                      placeholder="Create a password"
                    />
                  </div>

                  <div className="form-group">
                    <label htmlFor="confirmPassword">Confirm Password *</label>
                    <input
                      type="password"
                      id="confirmPassword"
                      name="confirmPassword"
                      value={formData.confirmPassword}
                      onChange={handleChange}
                      required
                      placeholder="Confirm your password"
                    />
                  </div>
                </div>

                <button 
                  type="submit" 
                  className={`btn btn-primary ${isLoading ? 'loading' : ''}`}
                  disabled={isLoading}
                >
                  {isLoading ? (
                    <>
                      <div className="spinner"></div>
                      Creating Account...
                    </>
                  ) : (
                    'Create Account'
                  )}
                </button>
              </form>

              <div className="auth-footer">
                <p>
                  Already have an account? <Link to="/login">Sign in here</Link>
                </p>
              </div>

              <div className="privacy-notice">
                <p>
                  By creating an account, you agree to our <a href="/terms">Terms of Service</a> and 
                  acknowledge our <a href="/privacy">Privacy Policy</a>.
                </p>
              </div>
            </div>

            <div className="auth-hero">
              <div className="hero-content">
                <div className="hero-icon">
                  <i className="fas fa-user-plus"></i>
                </div>
                <h3>Start Your Wellness Journey</h3>
                <p>Create your account to access personalized mental health support and exercise recommendations based on your age.</p>
                
                <div className="feature-highlights">
                  <div className="feature">
                    <i className="fas fa-heartbeat"></i>
                    <span>Personalized Mental Health Support</span>
                  </div>
                  <div className="feature">
                    <i className="fas fa-dumbbell"></i>
                    <span>Age-Based Exercise Plans</span>
                  </div>
                  <div className="feature">
                    <i className="fas fa-chart-line"></i>
                    <span>Progress Tracking</span>
                  </div>
                  <div className="feature">
                    <i className="fas fa-shield-alt"></i>
                    <span>Secure & Private</span>
                  </div>
                </div>

                <div className="age-benefits">
                  <h4>Age-Based Benefits:</h4>
                  <div className="benefit-item">
                    <strong>Teens (13-17):</strong> Sports-focused exercises and stress management
                  </div>
                  <div className="benefit-item">
                    <strong>Young Adults (18-35):</strong> High-intensity workouts and career stress support
                  </div>
                  <div className="benefit-item">
                    <strong>Adults (36-55):</strong> Balanced fitness and life management
                  </div>
                  <div className="benefit-item">
                    <strong>Seniors (56+):</strong> Gentle exercises and mental wellness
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

export default Register;