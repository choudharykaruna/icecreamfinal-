"use client";
import React, { useState } from "react";
import "bootstrap/dist/css/bootstrap.min.css";
import "./login.css";
import { useRouter } from "next/navigation";

const API_BASE = "http://localhost:5000/api"; // adjust to match your backend

const AdminLogin = () => {
  const [email, setEmail] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [otp, setOtp] = useState("");
  const [error, setError] = useState("");
  const router = useRouter();

  const handleSendOtp = async (e) => {
    e.preventDefault();

    if (!email) return setError("Please enter email");

    try {
      const res = await fetch(`${API_BASE}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });

      const data = await res.json();

      if (res.ok) {
        setOtpSent(true);
        setError("");
        alert("OTP sent to your email");
      } else {
        setError(data.message || "Failed to send OTP");
      }
    } catch (err) {
      console.error("Send OTP error:", err);
      setError("Something went wrong while sending OTP");
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();

    if (!otp) return setError("Please enter OTP");

    try {
      const res = await fetch(`${API_BASE}/auth/verify-otp`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, otp }),
      });

      const data = await res.json();

        if (res.ok) {
            alert("Login successful!");
            const tokenRes = await fetch(
              "http://localhost:5000/api/auth/verify-2fa",
              {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email, otp }), // or any required data
              }
            );

            const tokenData = await tokenRes.json();
            console.log(tokenData, "tokenData");
            if (tokenRes.ok) {
              sessionStorage.setItem("admin_token", tokenData.accessToken);
              router.push("/Admin/dashboards");
            } else {
              alert(tokenData.message || "Token generation failed");
            }
              // Store token if needed (e.g. in sessionStorage)
      } else {
        setError(data.message || "Invalid OTP");
      }
    } catch (err) {
      console.error("Verify OTP error:", err);
      setError("Something went wrong during verification");
    }
  };

  return (
    <div className="admin-login-bg d-flex align-items-center justify-content-center vh-100">
      <div className="admin-login-card shadow p-4 rounded">
        <h3 className="text-center mb-4 fw-bold">Admin Login</h3>
        <form onSubmit={otpSent ? handleVerifyOtp : handleSendOtp}>
          <div className="mb-3">
            <input
              type="email"
              className="form-control"
              placeholder="Enter Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={otpSent}
            />
          </div>

          {otpSent && (
            <div className="mb-3">
              <input
                type="text"
                className="form-control"
                placeholder="Enter OTP"
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
              />
            </div>
          )}

          {error && <div className="text-danger mb-2">{error}</div>}

          <button
            type="submit"
            className="btn btn-kulfi-yellow w-100 fw-semibold"
          >
            {otpSent ? "Verify OTP" : "Send OTP"}
          </button>
        </form>
        <div className="text-center mt-3">
          <a href="/Admin/register" className="text-purple small">
            ← Create Admin Account
          </a>
        </div>
      </div>
    </div>
  );
};

export default AdminLogin;
