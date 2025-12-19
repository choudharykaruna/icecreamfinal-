"use client";
import { useState } from "react";
import Link from "next/link";
import "./AgentLogin.css";
const API_BASE = process.env.NEXT_PUBLIC_API_BASE; 
export default function AgentLogin() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
    const [loading, setLoading] = useState(false);
    
  const handleLogin = async (e) => {
    e.preventDefault();

    try {
      setLoading(true);
      setMessage("");

      const res = await fetch(`${API_BASE}/auth/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, password }), // ✅ send password instead of OTP
      });

      const result = await res.json();

      if (res.ok) {
        setMessage("✅ Login successful");
        // Save token if API returns one
        if (result.accessToken) {
          localStorage.setItem("agentToken", result.accessToken);
        }
        // Redirect to dashboard (optional)
           window.location.href = "/Agent/agentdashboard";
      } else {
        setMessage(result.message || "❌ Invalid email or password");
      }
    } catch (error) {
      console.error("Login error:", error);
      setMessage("⚠️ Something went wrong. Please try again later.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-container">
      <div className="login-box">
        <h2>Delivery Agent Login</h2>

        <form onSubmit={handleLogin}>
          <input
            type="email"
            placeholder="Enter your email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <input
            type="password"
            placeholder="Enter Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          <button type="submit" disabled={loading}>
            {loading ? "Logging in..." : "Login"}
          </button>
        </form>

        {message && <p className="message">{message}</p>}

        <div className="links">
          <Link href="/">← Back to Home</Link>
          <Link href="/Agent/agentsignin">← Sign up as Agent</Link>
          <Link href="/login">← Login as Customer</Link>
          <Link href="/signup">← Sign up as Customer</Link>
        </div>
      </div>
    </div>
  );
}
