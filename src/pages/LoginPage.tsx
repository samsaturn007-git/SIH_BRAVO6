import { useState } from "react"
import { Link, useLocation, useNavigate } from "react-router-dom"
import { useAuth } from "@/contexts/AuthContext"
import { useTheme } from "@/contexts/ThemeContext"
import "@/styles/Login.css"

const smartCityFeatures = [
  {
    icon: "ri-dashboard-3-line",
    title: "Real-Time Dashboard",
    description: "Monitor city operations with live analytics, traffic patterns, and environmental data at your fingertips"
  },
  {
    icon: "ri-route-line",
    title: "Smart Traffic Control",
    description: "AI-powered traffic optimization, parking management, and route planning for efficient urban mobility"
  },
  {
    icon: "ri-shield-check-line",
    title: "Safety & Security",
    description: "24/7 surveillance monitoring, incident alerts, and emergency response coordination across the city"
  }
]

export function LoginPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const { login, loading, error: authError } = useAuth();
  const { isDarkMode, toggleDarkMode } = useTheme();
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [rememberMe, setRememberMe] = useState(false)
  const [error, setError] = useState("")
  const [focusedInput, setFocusedInput] = useState<string | null>(null)
  const successMessage = location.state?.message

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    // Basic validation
    if (!email || !password) {
      setError("Please fill in all fields");
      return;
    }

    if (!email.includes('@')) {
      setError("Please enter a valid email address");
      return;
    }

    try {
      await login(email, password, rememberMe);
      navigate('/dashboard', { replace: true });
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Invalid email or password";
      
      // Map common errors to user-friendly messages
      if (errorMessage.includes('Invalid login credentials')) {
        setError("Invalid email or password. Please try again.");
      } else if (errorMessage.includes('Email not confirmed')) {
        setError("Please verify your email address. Check your inbox for the confirmation link.");
      } else if (errorMessage.includes('Too many requests')) {
        setError("Too many login attempts. Please try again later.");
      } else {
        setError(errorMessage);
      }
    }
  }

  return (
    <div className="smart-login">
      {/* Background Image is handled in CSS */}

      {/* Theme Toggle */}
      <button
        className="theme-toggle-btn"
        onClick={toggleDarkMode}
        aria-label="Toggle theme"
      >
        <i className={`ri-${isDarkMode ? 'sun' : 'moon'}-line`}></i>
      </button>

      {/* Main Content */}
      <div className="login-grid">
        {/* Left Side - Features */}
        <div className="features-section">
          <div className="brand-header">
            <div className="brand-text">
              <h1 className="brand-title">UrbanX</h1>
              <p className="brand-subtitle">Smart City Intelligence Platform</p>
            </div>
          </div>

          <div className="tagline">
            <p>Welcome to UrbanX - Your comprehensive smart city dashboard for real-time urban management, data analytics, and intelligent decision-making.</p>
          </div>

          <div className="features-grid">
            {smartCityFeatures.map((feature, index) => (
              <div
                key={index}
                className="feature-card"
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <div className="feature-icon">
                  <i className={feature.icon}></i>
                </div>
                <div className="feature-content">
                  <h3>{feature.title}</h3>
                  <p>{feature.description}</p>
                </div>
                <div className="card-arrow">↗</div>
              </div>
            ))}
          </div>
        </div>

        {/* Right Side - Login Form */}
        <div className="form-section">
          <div className="login-card">
            <div className="card-glow" />

            <div className="card-header">
              <h2>Welcome Back to UrbanX</h2>
              <p className="card-description">Sign in to access your smart city control center</p>
            </div>

            {successMessage && (
              <div className="alert alert-success">
                <i className="ri-checkbox-circle-line"></i>
                <span>{successMessage}</span>
              </div>
            )}

            {(error || authError) && (
              <div className="alert alert-error">
                <i className="ri-error-warning-line"></i>
                <span>{error || authError}</span>
                <button 
                  type="button" 
                  className="alert-close"
                  onClick={() => setError("")}
                  aria-label="Close alert"
                >
                  <i className="ri-close-line"></i>
                </button>
              </div>
            )}

            <form onSubmit={handleSubmit} className="modern-form">
              <div className={`input-group ${focusedInput === 'email' ? 'focused' : ''} ${email ? 'filled' : ''}`}>
                <label htmlFor="email">
                  Email Address
                </label>
                <input
                  type="email"
                  id="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  onFocus={() => setFocusedInput('email')}
                  onBlur={() => setFocusedInput(null)}
                  required
                  autoComplete="email"
                  placeholder="Enter your email"
                />
              </div>

              <div className={`input-group ${focusedInput === 'password' ? 'focused' : ''} ${password ? 'filled' : ''}`}>
                <label htmlFor="password">
                  Password
                </label>
                <input
                  type={showPassword ? "text" : "password"}
                  id="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  onFocus={() => setFocusedInput('password')}
                  onBlur={() => setFocusedInput(null)}
                  required
                  autoComplete="current-password"
                  placeholder="Enter your password"
                />
                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                  tabIndex={-1}
                >
                  <i className={`ri-eye${showPassword ? '' : '-off'}-line`}></i>
                </button>
              </div>

              <div className="form-options">
                <label className="checkbox-label">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                  />
                  <span className="checkbox-custom"></span>
                  Remember me
                </label>
                <Link to="/forgot-password" className="forgot-link">Forgot Password?</Link>
              </div>

              <button
                type="submit"
                className="submit-button"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <span className="spinner"></span>
                    Authenticating...
                  </>
                ) : (
                  "Sign In"
                )}
              </button>

              <div className="divider">
                <span>or</span>
              </div>

              <div className="social-login">
                <button type="button" className="social-button">
                  <svg width="18" height="18" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M43.611 20.083H42V20H24v8h11.303c-1.649 4.657-6.08 8-11.303 8c-6.627 0-12-5.373-12-12s5.373-12 12-12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4C12.955 4 4 12.955 4 24s8.955 20 20 20s20-8.955 20-20c0-1.341-.138-2.65-.389-3.917z" fill="#FFC107"/>
                    <path d="M6.306 14.691l6.571 4.819C14.655 15.108 18.961 12 24 12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4C16.318 4 9.656 8.337 6.306 14.691z" fill="#FF3D00"/>
                    <path d="M24 44c5.166 0 9.86-1.977 13.409-5.192l-6.19-5.238A11.91 11.91 0 0124 36c-5.202 0-9.619-3.317-11.283-7.946l-6.522 5.025C9.505 39.556 16.227 44 24 44z" fill="#4CAF50"/>
                    <path d="M43.611 20.083H42V20H24v8h11.303a12.04 12.04 0 01-4.087 5.571l.003-.002l6.19 5.238C36.971 39.205 44 34 44 24c0-1.341-.138-2.65-.389-3.917z" fill="#1976D2"/>
                  </svg>
                  Google
                </button>
                <button type="button" className="social-button">
                  <svg width="18" height="18" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M44.5 24c0-11.322-9.178-20.5-20.5-20.5S3.5 12.678 3.5 24s9.178 20.5 20.5 20.5S44.5 35.322 44.5 24z" fill="#00A4EF"/>
                    <path d="M22.75 22.75h-8.5v8.5h8.5v-8.5z" fill="#FFB900"/>
                    <path d="M22.75 14.25h-8.5v8.5h8.5v-8.5z" fill="#F25022"/>
                    <path d="M31.25 22.75h-8.5v8.5h8.5v-8.5z" fill="#00A4EF"/>
                    <path d="M31.25 14.25h-8.5v8.5h8.5v-8.5z" fill="#7FBA00"/>
                  </svg>
                  Microsoft
                </button>
              </div>

              <p className="signup-prompt">
                New to UrbanX? <Link to="/signup" className="signup-link">Create Your Account</Link>
              </p>
            </form>
          </div>
        </div>
      </div>
    </div >
  )
}
