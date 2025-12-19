"use client";
import { useState } from "react";
import Link from "next/link";
import "./AgentSignup.css";

export default function AgentSignup() {
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
  });
  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [step, setStep] = useState("signup"); // "signup" → "otp"

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // Signup handler
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (formData.password !== formData.confirmPassword) {
      setMessage("Passwords do not match!");
      return;
    }

    const payload = {
      name: formData.fullName, // map fullName → name
      email: formData.email,
      role: "agent", // force role as agent
      mobile: formData.phone, // map phone → mobile
      shopName: "", // optional for agent (can keep blank)
      shopAddress: "", // optional for agent (can keep blank)
      password: formData.password,
    };

    try {
      setLoading(true);
      setMessage("");

      const res = await fetch(`${process.env.NEXT_PUBLIC_API_BASE}/agent/signup`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const result = await res.json();

      if (res.ok) {
        setMessage("Signup successful! OTP sent to your email.");
        setStep("otp"); // switch to OTP verification step
      } else {
        setMessage(result.message || "Signup failed. Try again.");
      }
    } catch (error) {
      console.error("Signup error:", error);
      setMessage("Something went wrong. Please try later.");
    } finally {
      setLoading(false);
    }
  };

  // OTP verification handler
  const handleVerifyOtp = async (e) => {
    e.preventDefault();

    try {
      setLoading(true);
      setMessage("");

      const email = formData.email;
      console.log(email);

      const res = await fetch(`${process.env.NEXT_PUBLIC_API_BASE}/auth/verify-otp`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, otp }),
      });

      const result = await res.json();

      if (res.ok) {
        setMessage("OTP verified! Redirecting to login...");
        setTimeout(() => {
          window.location.href = "/Agent/agentlogin";
        }, 1500);
      } else {
        setMessage(result.message || "Invalid OTP. Try again.");
      }
    } catch (error) {
      console.error("OTP verification error:", error);
      setMessage("Something went wrong. Please try later.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="signup-container">
      <div className="signup-card">
        <h2>Delivery Agent Signup</h2>

        {step === "signup" && (
          <form onSubmit={handleSubmit}>
            <input
              type="text"
              name="fullName"
              placeholder="Full Name"
              value={formData.fullName}
              onChange={handleChange}
              required
            />
            <input
              type="email"
              name="email"
              placeholder="Email"
              value={formData.email}
              onChange={handleChange}
              required
            />
            <input
              type="tel"
              name="phone"
              placeholder="Phone Number"
              value={formData.phone}
              onChange={handleChange}
              required
            />
            <input
              type="password"
              name="password"
              placeholder="Password"
              value={formData.password}
              onChange={handleChange}
              required
            />
            <input
              type="password"
              name="confirmPassword"
              placeholder="Confirm Password"
              value={formData.confirmPassword}
              onChange={handleChange}
              required
            />
            <button type="submit" disabled={loading}>
              {loading ? "Registering..." : "Register as Agent"}
            </button>
          </form>
        )}

        {step === "otp" && (
          <form onSubmit={handleVerifyOtp}>
            <input
              type="text"
              placeholder="Enter OTP"
              value={otp}
              onChange={(e) => setOtp(e.target.value)}
              required
            />
            <button type="submit" disabled={loading}>
              {loading ? "Verifying..." : "Verify OTP"}
            </button>
          </form>
        )}

        {message && <p className="message">{message}</p>}

        <div className="signup-links">
          <Link href="/Agent/agentlogin">← Login as Agent</Link>
          <Link href="/signup">← Signup as Customer</Link>
        </div>
      </div>
    </div>
  );
}
