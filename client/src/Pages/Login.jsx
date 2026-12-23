import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import "./Login.css"

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
  const res = await axios.post("https://ai-chatbot-using-mern-fullstack.onrender.com/api/login", {
    email,
    password,
  });

  // Runs ONLY when backend password validation succeeds (200 OK)
  if (res.data?.user) {
    localStorage.setItem("user", JSON.stringify(res.data.user));
    navigate("/chat"); // or "/home"
  }
} catch (err) {
  // Ensures no stale login session stays saved on failed password validation
  localStorage.removeItem("user");
  setError(err.response?.data?.error || "Invalid email or password");
}


    try {
      const res = await axios.post("https://ai-chatbot-using-mern-fullstack.onrender.com/api/login", {
        email,
        password,
      });

      // Save logged-in user info to localStorage
      localStorage.setItem("user", JSON.stringify(res.data.user));

      // Redirect to Chatbot page
      navigate("/chat");
    } catch (err) {
      setError(err.response?.data?.error || "Invalid email or password");
    } finally {
      setLoading(false);
    }
  };

 

  return (
    <div className="login-container">
      <form className="login-card" onSubmit={handleLogin}>
        <h2>Welcome Back</h2>
        <p className="login-subtitle">Login to continue to Chatbot</p>

        {error && <div className="login-error">{error}</div>}

        <input
          type="email"
          placeholder="Email Address"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />

        <div className="login-forgot">
          <Link to="/forgot-password">Forgot Password?</Link>
        </div>

        <button type="submit" disabled={loading}>
          {loading ? "Logging in..." : "Login"}
        </button>

        <p className="login-footer">
          Don&apos;t have an account? <Link to="/register">Register</Link>
        </p>
      </form>
    </div>
  );
}
