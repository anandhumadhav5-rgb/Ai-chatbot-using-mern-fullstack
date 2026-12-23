import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import "./ForgotPassword.css";

const API_URL = "https://ai-chatbot-using-mern-fullstack.onrender.com/api";

export default function ForgotPassword() {
  const [step, setStep] = useState(1); // 1 = Send OTP, 2 = Verify OTP & Reset
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  // Step 1: Request 6-digit OTP
  const handleSendOtp = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");
    setLoading(true);

    try {
      const res = await axios.post(`${API_URL}/forgot-password`, { email });
      setMessage(res.data.message || "OTP sent to your email.");
      setStep(2);
    } catch (err) {
      setError(err.response?.data?.error || "Failed to send OTP.");
    } finally {
      setLoading(false);
    }
  };

  // Step 2: Verify numeric OTP & update password
  const handleResetPassword = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");
    setLoading(true);

    try {
      const res = await axios.post(`${API_URL}/reset-password`, {
        email,
        otp: Number(otp),
        newPassword,
      });

      setMessage(res.data.message || "Password reset successful!");
      setTimeout(() => navigate("/login"), 1500);
    } catch (err) {
      setError(err.response?.data?.error || "Invalid or expired OTP.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fp-container">
      {step === 1 ? (
        <form className="fp-card" onSubmit={handleSendOtp}>
          <h2>Forgot Password</h2>
          <p className="fp-subtitle">Enter your registered email to receive an OTP</p>

          {error && <div className="fp-error">{error}</div>}
          {message && <div className="fp-success">{message}</div>}

          <input
            type="email"
            placeholder="Registered Email Address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <button type="submit" disabled={loading}>
            {loading ? "Sending OTP..." : "Send OTP"}
          </button>

          <p className="fp-footer">
            Remember your password? <Link to="/login">Back to Login</Link>
          </p>
        </form>
      ) : (
        <form className="fp-card" onSubmit={handleResetPassword}>
          <h2>Reset Password</h2>
          <p className="fp-subtitle">Enter the 6-digit OTP sent to {email}</p>

          {error && <div className="fp-error">{error}</div>}
          {message && <div className="fp-success">{message}</div>}

          <input type="email" value={email} disabled />

          <input
            type="number"
            placeholder="6-Digit OTP"
            value={otp}
            onChange={(e) => setOtp(e.target.value)}
            required
          />

          <div className="fp-password-box">
            <input
              type={showPassword ? "text" : "password"}
              placeholder="New Password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              required
            />
            <button
              type="button"
              className="fp-eye-btn"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? "🙈" : "👁️"}
            </button>
          </div>

          <button type="submit" disabled={loading}>
            {loading ? "Resetting..." : "Reset Password"}
          </button>

          <div className="fp-actions">
            <button
              type="button"
              className="fp-link-btn"
              onClick={() => {
                setStep(1);
                setError("");
                setMessage("");
              }}
            >
              Change Email
            </button>
            <button
              type="button"
              className="fp-link-btn"
              onClick={handleSendOtp}
              disabled={loading}
            >
              Resend OTP
            </button>
          </div>

          <p className="fp-footer">
            <Link to="/login">Back to Login</Link>
          </p>
        </form>
      )}
    </div>
  );
}
