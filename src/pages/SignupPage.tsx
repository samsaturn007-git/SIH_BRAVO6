import { useState } from "react"
import { useNavigate, Link } from "react-router-dom"
import { useAuth } from "@/contexts/AuthContext"
import { useTheme } from "@/contexts/ThemeContext"
import "@/styles/Login.css"

const smartCityFeatures = [
  {
    icon: "ri-government-line",
    title: "Authorized Access",
    description: "Secure government-verified authentication with role-based permissions for city administration"
  },
  {
    icon: "ri-lock-password-line",
    title: "Data Encryption",
    description: "Military-grade encryption protecting sensitive urban infrastructure and citizen information"
  },
  {
    icon: "ri-community-line",
    title: "Multi-City Network",
    description: "Connect to integrated urban systems across multiple smart city deployments nationwide"
  }
]

export function SignupPage() {
  const navigate = useNavigate()
  const { signup, loading, error: authError } = useAuth()
  const { isDarkMode, toggleDarkMode } = useTheme()
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [name, setName] = useState("")
  const [error, setError] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [focusedInput, setFocusedInput] = useState<string | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")

    // Validation
    if (!name.trim()) {
      setError("Please enter your full name")
      return
    }

    if (!email || !email.includes('@')) {
      setError("Please enter a valid email address")
      return
    }

    if (password.length < 6) {
      setError("Password must be at least 6 characters long")
      return
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match")
      return
    }

    try {
      await signup(email, password, name)
      navigate("/dashboard", {
        replace: true
      })
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Failed to sign up";
      
      // Map common errors to user-friendly messages
      if (errorMessage.includes('already registered') || errorMessage.includes('already exists')) {
        setError("This email is already registered. Please login instead.");
      } else if (errorMessage.includes('Password should be at least')) {
        setError("Password must be at least 6 characters long");
      } else if (errorMessage.includes('email to confirm')) {
        setError("Account created! Please check your email to confirm your account.");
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
              <h1 className="brand-title">Join UrbanX</h1>
              <p className="brand-subtitle">Your Gateway to Smart City Management</p>
            </div>
          </div>

          <div className="tagline">
            <p>Create your UrbanX account to unlock powerful tools for city operations, real-time monitoring, and data-driven urban planning.</p>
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

        {/* Right Side - Signup Form */}
        <div className="form-section">
          <div className="login-card signup-card">
            <div className="card-glow" />

            <div className="card-header">
              <h2>Create Your UrbanX Account</h2>
              <p className="card-description">Join the future of urban intelligence</p>
            </div>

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

            <form onSubmit={handleSubmit} className="modern-form compact-form">
              <div className="form-row">
                <div className={`input-group ${focusedInput === 'name' ? 'focused' : ''} ${name ? 'filled' : ''}`}>
                  <label htmlFor="name">Full Name</label>
                  <input
                    type="text"
                    id="name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    onFocus={() => setFocusedInput('name')}
                    onBlur={() => setFocusedInput(null)}
                    required
                    autoComplete="name"
                    placeholder="John Doe"
                  />
                </div>

                <div className={`input-group ${focusedInput === 'email' ? 'focused' : ''} ${email ? 'filled' : ''}`}>
                  <label htmlFor="email">Email Address</label>
                  <input
                    type="email"
                    id="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    onFocus={() => setFocusedInput('email')}
                    onBlur={() => setFocusedInput(null)}
                    required
                    autoComplete="email"
                    placeholder="john@example.com"
                  />
                </div>
              </div>

              <div className="form-row">
                <div className={`input-group ${focusedInput === 'password' ? 'focused' : ''} ${password ? 'filled' : ''}`}>
                  <label htmlFor="password">Password</label>
                  <input
                    type={showPassword ? "text" : "password"}
                    id="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    onFocus={() => setFocusedInput('password')}
                    onBlur={() => setFocusedInput(null)}
                    required
                    autoComplete="new-password"
                    placeholder="••••••••"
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

                <div className={`input-group ${focusedInput === 'confirmPassword' ? 'focused' : ''} ${confirmPassword ? 'filled' : ''}`}>
                  <label htmlFor="confirmPassword">Confirm</label>
                  <input
                    type={showConfirmPassword ? "text" : "password"}
                    id="confirmPassword"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    onFocus={() => setFocusedInput('confirmPassword')}
                    onBlur={() => setFocusedInput(null)}
                    required
                    autoComplete="new-password"
                    placeholder="••••••••"
                  />
                  <button
                    type="button"
                    className="password-toggle"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    tabIndex={-1}
                  >
                    <i className={`ri-eye${showConfirmPassword ? '' : '-off'}-line`}></i>
                  </button>
                </div>
              </div>

              <button
                type="submit"
                className="submit-button"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <span className="spinner"></span>
                    Creating...
                  </>
                ) : (
                  "Sign Up"
                )}
              </button>

              <div className="divider" style={{ margin: '1rem 0' }}>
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

              <p className="signup-prompt" style={{ marginTop: '1rem' }}>
                Already on UrbanX? <Link to="/login" className="signup-link">Sign In Here</Link>
              </p>
            </form>
          </div>
        </div>
      </div>
    </div>
  )
}