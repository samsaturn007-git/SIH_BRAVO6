import { useState, useEffect } from "react"
import { useNavigate } from "react-router-dom"
import { useTheme } from "@/contexts/ThemeContext"
import "@/styles/Login.css"

export function ResetPasswordPage() {
  const navigate = useNavigate()
  const { isDarkMode, toggleDarkMode } = useTheme()
  const [password, setPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [focusedInput, setFocusedInput] = useState<string | null>(null)
  const [isValidToken, setIsValidToken] = useState(false)

  useEffect(() => {
    // Check if we have a valid reset token in the URL
    const hashParams = new URLSearchParams(window.location.hash.substring(1))
    const accessToken = hashParams.get('access_token')
    const type = hashParams.get('type')
    
    if (accessToken && type === 'recovery') {
      setIsValidToken(true)
    } else {
      setError("Invalid or expired password reset link")
    }
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")

    if (password.length < 6) {
      setError("Password must be at least 6 characters long")
      return
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match")
      return
    }

    setLoading(true)

    try {
      const { supabase } = await import('@/lib/supabase')
      
      const { error } = await supabase.auth.updateUser({
        password: password
      })

      if (error) throw error

      // Success - redirect to login
      navigate('/login', {
        replace: true,
        state: { message: "Password updated successfully! Please log in with your new password." }
      })
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to reset password")
      setLoading(false)
    }
  }

  if (!isValidToken && error) {
    return (
      <div className="smart-login">
        <button
          className="theme-toggle-btn"
          onClick={toggleDarkMode}
          aria-label="Toggle theme"
        >
          <i className={`ri-${isDarkMode ? 'sun' : 'moon'}-line`}></i>
        </button>

        <div className="login-grid" style={{ gridTemplateColumns: '1fr' }}>
          <div className="form-section" style={{ maxWidth: '500px', margin: '0 auto' }}>
            <div className="login-card">
              <div className="card-header">
                <div className="mb-6 text-center">
                  <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-red-500/20 mb-4">
                    <i className="ri-error-warning-line text-3xl text-red-500"></i>
                  </div>
                </div>
                <h2>Invalid Reset Link</h2>
                <p className="card-description">
                  This password reset link is invalid or has expired. Please request a new one.
                </p>
              </div>
              <div className="text-center mt-6">
                <button
                  onClick={() => navigate('/forgot-password')}
                  className="submit-button"
                >
                  Request New Link
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="smart-login">
      <button
        className="theme-toggle-btn"
        onClick={toggleDarkMode}
        aria-label="Toggle theme"
      >
        <i className={`ri-${isDarkMode ? 'sun' : 'moon'}-line`}></i>
      </button>

      <div className="login-grid" style={{ gridTemplateColumns: '1fr' }}>
        <div className="form-section" style={{ maxWidth: '500px', margin: '0 auto' }}>
          <div className="login-card">
            <div className="card-glow" />

            <div className="card-header">
              <div className="mb-6 text-center">
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gradient-to-br from-blue-500 to-cyan-500 mb-4">
                  <i className="ri-lock-unlock-line text-3xl text-white"></i>
                </div>
              </div>
              <h2>Set New Password</h2>
              <p className="card-description">
                Enter your new password below
              </p>
            </div>

            {error && (
              <div className="alert alert-error">
                <i className="ri-error-warning-line"></i>
                <span>{error}</span>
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
              <div className={`input-group ${focusedInput === 'password' ? 'focused' : ''} ${password ? 'filled' : ''}`}>
                <label htmlFor="password">
                  New Password
                </label>
                <input
                  type={showPassword ? "text" : "password"}
                  id="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  onFocus={() => setFocusedInput('password')}
                  onBlur={() => setFocusedInput(null)}
                  required
                  autoComplete="new-password"
                  placeholder="Enter new password"
                  minLength={6}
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
                <label htmlFor="confirmPassword">
                  Confirm New Password
                </label>
                <input
                  type={showConfirmPassword ? "text" : "password"}
                  id="confirmPassword"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  onFocus={() => setFocusedInput('confirmPassword')}
                  onBlur={() => setFocusedInput(null)}
                  required
                  autoComplete="new-password"
                  placeholder="Confirm new password"
                  minLength={6}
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

              <button
                type="submit"
                className="submit-button"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <span className="spinner"></span>
                    Updating Password...
                  </>
                ) : (
                  <>
                    <i className="ri-check-line mr-2"></i>
                    Update Password
                  </>
                )}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  )
}
