import { useState } from "react"
import { Link } from "react-router-dom"
import { useTheme } from "@/contexts/ThemeContext"
import "@/styles/Login.css"

export function ForgotPasswordPage() {
  const { isDarkMode, toggleDarkMode } = useTheme()
  const [email, setEmail] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [success, setSuccess] = useState(false)
  const [focusedInput, setFocusedInput] = useState<string | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setSuccess(false)

    if (!email || !email.includes('@')) {
      setError("Please enter a valid email address")
      return
    }

    setLoading(true)

    try {
      const { supabase } = await import('@/lib/supabase')
      
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/reset-password`,
      })

      if (error) throw error

      setSuccess(true)
      setEmail("")
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to send reset email")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="smart-login">
      {/* Theme Toggle */}
      <button
        className="theme-toggle-btn"
        onClick={toggleDarkMode}
        aria-label="Toggle theme"
      >
        <i className={`ri-${isDarkMode ? 'sun' : 'moon'}-line`}></i>
      </button>

      {/* Main Content */}
      <div className="login-grid" style={{ gridTemplateColumns: '1fr' }}>
        {/* Centered Form */}
        <div className="form-section" style={{ maxWidth: '500px', margin: '0 auto' }}>
          <div className="login-card">
            <div className="card-glow" />

            <div className="card-header">
              <div className="mb-6 text-center">
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gradient-to-br from-blue-500 to-cyan-500 mb-4">
                  <i className="ri-lock-password-line text-3xl text-white"></i>
                </div>
              </div>
              <h2>Reset Your Password</h2>
              <p className="card-description">
                Enter your email address and we'll send you a link to reset your password
              </p>
            </div>

            {success && (
              <div className="alert alert-success">
                <i className="ri-mail-check-line"></i>
                <span>
                  Password reset link sent! Please check your email inbox and spam folder.
                </span>
              </div>
            )}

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
                  disabled={loading || success}
                />
              </div>

              <button
                type="submit"
                className="submit-button"
                disabled={loading || success}
              >
                {loading ? (
                  <>
                    <span className="spinner"></span>
                    Sending...
                  </>
                ) : success ? (
                  <>
                    <i className="ri-check-line mr-2"></i>
                    Email Sent
                  </>
                ) : (
                  <>
                    <i className="ri-mail-send-line mr-2"></i>
                    Send Reset Link
                  </>
                )}
              </button>

              <div className="text-center mt-6">
                <p className="text-sm text-gray-400">
                  Remember your password?{" "}
                  <Link to="/login" className="signup-link">
                    Back to Login
                  </Link>
                </p>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  )
}
