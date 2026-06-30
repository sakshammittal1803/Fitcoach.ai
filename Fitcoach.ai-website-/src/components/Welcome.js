import React, { useEffect, useCallback, useState } from 'react';
import { useNavigate } from 'react-router-dom';

const Welcome = () => {
  const navigate = useNavigate();
  const [isSignUp, setIsSignUp] = useState(false);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    confirmPassword: '',
    name: ''
  });
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);

  // Separate callback function (like standalone)
  const handleCredentialResponse = useCallback((response) => {
    console.log('Google credential received:', response);
    
    if (response.credential) {
      try {
        // Parse JWT token (exact same as standalone)
        const base64Url = response.credential.split('.')[1];
        const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
        const jsonPayload = decodeURIComponent(
          atob(base64).split('').map(c => 
            '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2)
          ).join('')
        );
        const userInfo = JSON.parse(jsonPayload);
        
        console.log('User info:', userInfo);
        
        // Store user data (exact same as standalone)
        const userData = {
          id: userInfo.sub,
          name: userInfo.name,
          email: userInfo.email,
          picture: userInfo.picture,
          given_name: userInfo.given_name,
          family_name: userInfo.family_name
        };
        
        localStorage.setItem('googleUser', JSON.stringify(userData));
        localStorage.setItem('userName', userData.name);
        
        console.log('User data saved, redirecting...');
        
        // Redirect based on profile completion
        const userProfile = localStorage.getItem('userProfile');
        if (userProfile) {
          navigate('/chat');
        } else {
          navigate('/onboarding');
        }
      } catch (error) {
        console.error('Error processing credential:', error);
        alert('Login processing failed: ' + error.message);
      }
    } else {
      console.error('No credential in response');
      alert('No credential received from Google');
    }
  }, [navigate]);

  useEffect(() => {
    // Check if user is already authenticated (Google or Manual)
    const savedUser = localStorage.getItem('googleUser');
    if (savedUser) {
      try {
        JSON.parse(savedUser); // Validate JSON format
        // Valid user data exists, redirect based on profile completion
        const userProfile = localStorage.getItem('userProfile');
        if (userProfile) {
          navigate('/chat');
        } else {
          navigate('/onboarding');
        }
      } catch (error) {
        // Invalid user data, clear it
        localStorage.removeItem('googleUser');
        localStorage.removeItem('userName');
      }
    }
  }, [navigate]);

  useEffect(() => {
    // Load Google Identity Services and initialize immediately
    const loadAndInitGoogle = () => {
      const script = document.createElement('script');
      script.src = 'https://accounts.google.com/gsi/client';
      script.async = true;
      script.defer = true;
      
      script.onload = () => {
        console.log('Google script loaded, initializing...');
        // Wait a moment for Google to be ready
        setTimeout(() => {
          if (window.google && window.google.accounts) {
            console.log('Google is ready!');
            // Pre-initialize Google OAuth
            try {
              window.google.accounts.id.initialize({
                client_id: process.env.REACT_APP_GOOGLE_CLIENT_ID,
                callback: handleCredentialResponse,
              });
              console.log('Google OAuth pre-initialized');
            } catch (error) {
              console.error('Pre-initialization failed:', error);
            }
          }
        }, 1000);
      };
      
      document.head.appendChild(script);
    };

    loadAndInitGoogle();
  }, [handleCredentialResponse]);

  const handleGoogleLogin = () => {
    console.log('Google login clicked');
    
    // Try the direct method first
    if (window.google && window.google.accounts) {
      try {
        // Re-initialize (like standalone does)
        window.google.accounts.id.initialize({
          client_id: process.env.REACT_APP_GOOGLE_CLIENT_ID,
          callback: handleCredentialResponse,
        });
        
        console.log('Showing Google prompt...');
        
        // Show prompt (exact same as standalone)
        window.google.accounts.id.prompt((notification) => {
          console.log('Prompt notification:', notification.getMomentType());
          
          if (notification.isNotDisplayed() || notification.isSkippedMoment()) {
            console.log('Prompt not displayed, trying popup method...');
            handleGoogleLoginPopup();
          }
        });
        
      } catch (error) {
        console.error('Direct Google login error:', error);
        console.log('Falling back to popup method...');
        handleGoogleLoginPopup();
      }
    } else {
      console.log('Google not ready, using popup method...');
      handleGoogleLoginPopup();
    }
  };

  const handleGoogleLoginPopup = () => {
    // Open the working standalone OAuth in a popup
    const popup = window.open(
      '/google-oauth-popup.html',
      'googleLogin',
      'width=500,height=600,scrollbars=yes,resizable=yes'
    );
    
    // Check if popup was blocked
    if (!popup) {
      alert('Popup blocked! Please allow popups for this site and try again.');
      return;
    }
    
    // Monitor popup for completion
    const checkClosed = setInterval(() => {
      if (popup.closed) {
        clearInterval(checkClosed);
        console.log('Popup closed, checking for login...');
        
        // Check if user was logged in
        const savedUser = localStorage.getItem('googleUser');
        if (savedUser) {
          console.log('Login detected, redirecting...');
          const userProfile = localStorage.getItem('userProfile');
          if (userProfile) {
            navigate('/chat');
          } else {
            navigate('/onboarding');
          }
        }
      }
    }, 1000);
    
    // Timeout after 5 minutes
    setTimeout(() => {
      if (!popup.closed) {
        popup.close();
        clearInterval(checkClosed);
      }
    }, 300000);
  };



  const handleGuestLogin = () => {
    navigate('/onboarding');
  };

  // Manual login/registration functions
  const validateEmail = (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!validateEmail(formData.email)) {
      newErrors.email = 'Please enter a valid email address';
    }

    if (!formData.password.trim()) {
      newErrors.password = 'Password is required';
    } else if (formData.password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    }

    if (isSignUp) {
      if (!formData.name.trim()) {
        newErrors.name = 'Name is required';
      }

      if (!formData.confirmPassword.trim()) {
        newErrors.confirmPassword = 'Please confirm your password';
      } else if (formData.password !== formData.confirmPassword) {
        newErrors.confirmPassword = 'Passwords do not match';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const handleManualLogin = async () => {
    if (!validateForm()) return;

    setIsLoading(true);
    
    try {
      // Get stored users
      const storedUsers = JSON.parse(localStorage.getItem('fitcoachUsers') || '[]');
      
      // Find user with matching email and password
      const user = storedUsers.find(u => 
        u.email.toLowerCase() === formData.email.toLowerCase() && 
        u.password === formData.password
      );

      if (user) {
        // Login successful
        const userData = {
          id: user.id,
          name: user.name,
          email: user.email,
          picture: null, // No profile picture for manual accounts
          loginType: 'manual'
        };

        localStorage.setItem('googleUser', JSON.stringify(userData));
        localStorage.setItem('userName', userData.name);

        // Check if user has completed profile
        const userProfile = localStorage.getItem('userProfile');
        if (userProfile) {
          navigate('/chat');
        } else {
          navigate('/onboarding');
        }
      } else {
        setErrors({ general: 'Invalid email or password. Please try again.' });
      }
    } catch (error) {
      console.error('Login error:', error);
      setErrors({ general: 'Login failed. Please try again.' });
    } finally {
      setIsLoading(false);
    }
  };

  const handleManualSignUp = async () => {
    if (!validateForm()) return;

    setIsLoading(true);

    try {
      // Get stored users
      const storedUsers = JSON.parse(localStorage.getItem('fitcoachUsers') || '[]');
      
      // Check if email already exists
      const existingUser = storedUsers.find(u => 
        u.email.toLowerCase() === formData.email.toLowerCase()
      );

      if (existingUser) {
        setErrors({ email: 'An account with this email already exists' });
        setIsLoading(false);
        return;
      }

      // Create new user
      const newUser = {
        id: 'manual_' + Date.now(),
        name: formData.name,
        email: formData.email,
        password: formData.password,
        createdAt: new Date().toISOString(),
        loginType: 'manual'
      };

      // Save user
      const updatedUsers = [...storedUsers, newUser];
      localStorage.setItem('fitcoachUsers', JSON.stringify(updatedUsers));

      // Auto-login after registration
      const userData = {
        id: newUser.id,
        name: newUser.name,
        email: newUser.email,
        picture: null,
        loginType: 'manual'
      };

      localStorage.setItem('googleUser', JSON.stringify(userData));
      localStorage.setItem('userName', userData.name);

      // Redirect to onboarding for new users
      navigate('/onboarding');
    } catch (error) {
      console.error('Registration error:', error);
      setErrors({ general: 'Registration failed. Please try again.' });
    } finally {
      setIsLoading(false);
    }
  };

  const handleFormSubmit = (e) => {
    e.preventDefault();
    if (isSignUp) {
      handleManualSignUp();
    } else {
      handleManualLogin();
    }
  };

  const toggleSignUp = () => {
    setIsSignUp(!isSignUp);
    setFormData({
      email: '',
      password: '',
      confirmPassword: '',
      name: ''
    });
    setErrors({});
  };

  return (
    <div className="animated-login-container">
      {/* Animated Background */}
      <div className="animated-background">
        <div className="floating-shape shape-1"></div>
        <div className="floating-shape shape-2"></div>
      </div>

      {/* Login Form */}
      <div className="login-form">
        <h3 className="login-title">
          {isSignUp ? 'Join FitCoach AI' : 'Welcome to FitCoach AI'}
        </h3>
        <p className="login-subtitle">Your Personal AI Fitness Coach</p>
        
        <form onSubmit={handleFormSubmit} className="form-content">
          {/* General Error Message */}
          {errors.general && (
            <div className="error-message general-error">
              {errors.general}
            </div>
          )}

          {/* Name Field (Sign Up Only) */}
          {isSignUp && (
            <div className="input-group">
              <label htmlFor="name">Full Name</label>
              <input 
                type="text" 
                placeholder="Enter your full name" 
                id="name"
                name="name"
                value={formData.name}
                onChange={handleInputChange}
                className={`login-input ${errors.name ? 'error' : ''}`}
              />
              {errors.name && <span className="error-message">{errors.name}</span>}
            </div>
          )}

          {/* Email Field */}
          <div className="input-group">
            <label htmlFor="email">Email Address</label>
            <input 
              type="email" 
              placeholder="Enter your email address" 
              id="email"
              name="email"
              value={formData.email}
              onChange={handleInputChange}
              className={`login-input ${errors.email ? 'error' : ''}`}
            />
            {errors.email && <span className="error-message">{errors.email}</span>}
          </div>

          {/* Password Field */}
          <div className="input-group">
            <label htmlFor="password">Password</label>
            <input 
              type="password" 
              placeholder={isSignUp ? "Create a password (min 6 characters)" : "Enter your password"}
              id="password"
              name="password"
              value={formData.password}
              onChange={handleInputChange}
              className={`login-input ${errors.password ? 'error' : ''}`}
            />
            {errors.password && <span className="error-message">{errors.password}</span>}
          </div>

          {/* Confirm Password Field (Sign Up Only) */}
          {isSignUp && (
            <div className="input-group">
              <label htmlFor="confirmPassword">Confirm Password</label>
              <input 
                type="password" 
                placeholder="Confirm your password" 
                id="confirmPassword"
                name="confirmPassword"
                value={formData.confirmPassword}
                onChange={handleInputChange}
                className={`login-input ${errors.confirmPassword ? 'error' : ''}`}
              />
              {errors.confirmPassword && <span className="error-message">{errors.confirmPassword}</span>}
            </div>
          )}

          {/* Submit Button */}
          <button 
            type="submit"
            className="login-button"
            disabled={isLoading}
          >
            {isLoading ? (
              <span className="loading-spinner">
                <svg className="animate-spin" width="20" height="20" viewBox="0 0 24 24" fill="none">
                  <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" strokeOpacity="0.3"/>
                  <path fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"/>
                </svg>
                {isSignUp ? 'Creating Account...' : 'Signing In...'}
              </span>
            ) : (
              isSignUp ? 'Create Account' : 'Sign In'
            )}
          </button>

          {/* Toggle Sign Up/Sign In */}
          <div className="auth-toggle">
            <button 
              type="button"
              onClick={toggleSignUp}
              className="auth-toggle-link"
            >
              {isSignUp ? 'Already have an account? Sign In' : "Don't have an account? Sign Up"}
            </button>
          </div>

          {/* Social Login */}
          <div className="social-login">
            <div 
              className="social-button google-button"
              onClick={handleGoogleLogin}
            >
              <svg className="social-icon" viewBox="0 0 24 24" width="20" height="20">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
              </svg>
              Google
            </div>
            <div 
              className="social-button guest-button"
              onClick={handleGuestLogin}
            >
              <svg className="social-icon" viewBox="0 0 24 24" width="20" height="20" fill="currentColor">
                <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/>
              </svg>
              Guest
            </div>
          </div>

          {/* Forgot Password (Login Only) */}
          {!isSignUp && (
            <div className="forgot-password">
              <button 
                type="button"
                onClick={() => alert('Password reset feature coming soon!')}
                className="forgot-password-link"
              >
                Forgot Password?
              </button>
            </div>
          )}
        </form>
      </div>

      {/* Hidden Google button fallback */}
      <div id="hidden-google-button" style={{display: 'none'}}></div>
    </div>
  );
};

export default Welcome;