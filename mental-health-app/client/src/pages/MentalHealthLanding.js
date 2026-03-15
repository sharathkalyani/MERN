import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import 'bootstrap/dist/css/bootstrap.min.css';
import './MentalHealthLanding.css';

const MentalHealthLanding = () => {
  const navigate = useNavigate();
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleGetStarted = () => {
    navigate('/login');
  };

  const teamMembers = [
    {
      id: 1,
      name: "Kalyani Sharath",
      role: "Team Member",
      image: "https://i.postimg.cc/90ssHYSm/sharath.jpg",
      
    },
    {
      id: 2,
      name: "Avinash K P",
      role: "Team Member",
      image: "https://i.postimg.cc/XNmsT27q/Whats-App-Image-2025-11-10-at-13-07-04-f05fc75f.jpg",
      
    },
    {
      id: 3,
      name: "Yuvaraj K B",
      role: "Team Member",
      image: "https://i.postimg.cc/WbcMGx1C/Whats-App-Image-2025-11-10-at-13-08-00-5c6ef43e.jpg",
      
    },
    {
      id: 4,
      name: "Darshan H G",
      role: "Team Member",
      image: "https://i.postimg.cc/VNSjzwN7/Whats-App-Image-2025-11-10-at-13-12-44-6067e92e.jpg",
      
    }
  ];

  const features = [
    {
      icon: "fas fa-brain",
      title: "Personalized Therapy",
      description: "Tailored sessions based on your unique needs and goals with licensed professionals."
    },
    {
      icon: "fas fa-calendar-check",
      title: "Flexible Scheduling",
      description: "Book sessions at your convenience with 24/7 availability and easy rescheduling."
    },
    {
      icon: "fas fa-shield-alt",
      title: "Complete Privacy",
      description: "Your sessions and data are encrypted and protected with strict confidentiality."
    },
    {
      icon: "fas fa-mobile-alt",
      title: "Mobile Access",
      description: "Access therapy sessions and resources from anywhere through our mobile app."
    },
    {
      icon: "fas fa-chart-line",
      title: "Progress Tracking",
      description: "Monitor your mental health journey with detailed progress reports and insights."
    },
    {
      icon: "fas fa-users",
      title: "Support Community",
      description: "Connect with others in safe, moderated group sessions and discussions."
    }
  ];

  const howItWorks = [
    {
      step: "1",
      title: "Sign Up & Assessment",
      description: "Create your account and complete our initial mental health assessment.",
      icon: "fas fa-user-plus"
    },
    {
      step: "2",
      title: "Match with Specialist",
      description: "Get matched with the perfect therapist based on your needs and preferences.",
      icon: "fas fa-handshake"
    },
    {
      step: "3",
      title: "Schedule Session",
      description: "Book your first session at a time that works best for your schedule.",
      icon: "fas fa-calendar-alt"
    },
    {
      step: "4",
      title: "Begin Your Journey",
      description: "Start your therapy sessions and begin your path to better mental health.",
      icon: "fas fa-heart"
    }
  ];

  return (
    <div className="mental-health-page">
      {/* Header/Navbar */}
      <header className={`navbar navbar-expand-lg navbar-light fixed-top ${isScrolled ? 'scrolled' : ''}`}>
        <div className="container">
          <a className="navbar-brand" href="#">
            <i className="fas fa-brain me-2"></i>
            MindWell
          </a>
          <button 
            className="navbar-toggler" 
            type="button" 
            data-bs-toggle="collapse" 
            data-bs-target="#navbarNav"
          >
            <span className="navbar-toggler-icon"></span>
          </button>
          <div className="collapse navbar-collapse" id="navbarNav">
            <ul className="navbar-nav ms-auto">
              <li className="nav-item">
                <a className="nav-link" href="#home">Home</a>
              </li>
              <li className="nav-item">
                <a className="nav-link" href="#features">Features</a>
              </li>
              <li className="nav-item">
                <a className="nav-link" href="#how-it-works">How It Works</a>
              </li>
              <li className="nav-item">
                <a className="nav-link" href="#team">Our Team</a>
              </li>
            </ul>
            <button className="btn btn-primary ms-3" onClick={handleGetStarted}>
              Get Started
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section id="home" className="hero-section">
        <div className="container">
          <div className="row align-items-center">
            <div className="col-lg-6">
              <h1>Your Journey to Better Mental Health Starts Here</h1>
              <p className="lead">
                Connect with licensed therapists, access valuable resources, and take control of your mental wellbeing in a safe, supportive environment.
              </p>
              <div className="hero-btns">
                <button className="btn btn-primary btn-lg" onClick={handleGetStarted}>
                  Get Started Today
                </button>
                <button className="btn btn-outline-light btn-lg">
                  Learn More
                </button>
              </div>
              <div className="hero-stats mt-5">
                <div className="row">
                  <div className="col-4">
                    <h3>500+</h3>
                    <p>Licensed Therapists</p>
                  </div>
                  <div className="col-4">
                    <h3>50K+</h3>
                    <p>People Helped</p>
                  </div>
                  <div className="col-4">
                    <h3>98%</h3>
                    <p>Satisfaction Rate</p>
                  </div>
                </div>
              </div>
            </div>
            <div className="col-lg-6">
              <div className="hero-image">
                <div className="floating-element element-1">
                  <i className="fas fa-heart"></i>
                  <span>Self Care</span>
                </div>
                <div className="floating-element element-2">
                  <i className="fas fa-head-side-virus"></i>
                  <span>Therapy</span>
                </div>
                <div className="floating-element element-3">
                  <i className="fas fa-hands-helping"></i>
                  <span>Support</span>
                </div>
                <div className="main-graphic">
                  <div className="circle-bg"></div>
                  <div className="graphic-person"></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="features-section">
        <div className="container">
          <div className="section-title">
            <h2>Comprehensive Mental Health Support</h2>
            <p>We provide a complete ecosystem for your mental wellbeing with evidence-based approaches</p>
          </div>
          <div className="row">
            {features.map((feature, index) => (
              <div key={index} className="col-lg-4 col-md-6 mb-4">
                <div className="feature-card">
                  <div className="feature-icon">
                    <i className={feature.icon}></i>
                  </div>
                  <h3>{feature.title}</h3>
                  <p>{feature.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section id="how-it-works" className="how-it-works-section">
        <div className="container">
          <div className="section-title">
            <h2>How It Works</h2>
            <p>Starting your mental health journey is simple and straightforward</p>
          </div>
          <div className="row">
            {howItWorks.map((step, index) => (
              <div key={index} className="col-lg-3 col-md-6 mb-4">
                <div className="step-card">
                  <div className="step-number">{step.step}</div>
                  <div className="step-icon">
                    <i className={step.icon}></i>
                  </div>
                  <h3>{step.title}</h3>
                  <p>{step.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Team Section */}
      <section id="team" className="team-section">
        <div className="container">
          <div className="section-title">
            <h2>Meet Our Team</h2>
            <p>Our licensed professionals are here to support you every step of the way</p>
          </div>
          <div className="row">
            {teamMembers.map(member => (
              <div key={member.id} className="col-lg-3 col-md-6 mb-4">
                <div className="team-card">
                  <div className="team-image">
                    <img src={member.image} alt={member.name} />
                    <div className="team-overlay">
                      <div className="social-links">
                        <a href="#"><i className="fab fa-linkedin-in"></i></a>
                        <a href="#"><i className="fab fa-twitter"></i></a>
                        <a href="#"><i className="fas fa-envelope"></i></a>
                      </div>
                    </div>
                  </div>
                  <div className="team-info">
                    <h3>{member.name}</h3>
                    <p className="role">{member.role}</p>
                    <p className="description">{member.description}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="footer-section">
        <div className="container">
          <div className="row">
            <div className="col-lg-4 mb-4">
              <h3><i className="fas fa-brain me-2"></i>MindWell</h3>
              <p>Providing accessible mental health support to help you live your best life.</p>
              <div className="social-links">
                <a href="#"><i className="fab fa-facebook-f"></i></a>
                <a href="#"><i className="fab fa-twitter"></i></a>
                <a href="#"><i className="fab fa-instagram"></i></a>
                <a href="#"><i className="fab fa-linkedin-in"></i></a>
              </div>
            </div>
            <div className="col-lg-2 col-md-6 mb-4">
              <h4>Quick Links</h4>
              <ul className="footer-links">
                <li><a href="#home">Home</a></li>
                <li><a href="#features">Features</a></li>
                <li><a href="#how-it-works">How It Works</a></li>
                <li><a href="#team">Our Team</a></li>
              </ul>
            </div>
            <div className="col-lg-3 col-md-6 mb-4">
              <h4>Services</h4>
              <ul className="footer-links">
                <li><a href="#">Individual Therapy</a></li>
                <li><a href="#">Couples Counseling</a></li>
                <li><a href="#">Group Sessions</a></li>
                <li><a href="#">Crisis Support</a></li>
              </ul>
            </div>
            <div className="col-lg-3 col-md-6 mb-4">
              <h4>Contact Us</h4>
              <ul className="footer-links">
                <li><i className="fas fa-phone me-2"></i>1-800-MINDWELL</li>
                <li><i className="fas fa-envelope me-2"></i>support@mindwell.com</li>
                <li><i className="fas fa-map-marker-alt me-2"></i>123 Wellness St, Health City</li>
              </ul>
            </div>
          </div>
          <div className="footer-bottom">
            <p>&copy; 2023 MindWell. All rights reserved. | <a href="#">Privacy Policy</a> | <a href="#">Terms of Service</a></p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default MentalHealthLanding;