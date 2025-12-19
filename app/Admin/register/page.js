"use client";

import React, { useState } from "react";
import "bootstrap/dist/css/bootstrap.min.css";
import "./register.css";
import { useRouter } from "next/navigation";

const AdminRegister = () => {
  const router = useRouter();
  const [formData, setFormData] = useState({
    username: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const handleChange = (e) => {
    console.log("XX");
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    console.log(formData);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const { username, email, password, confirmPassword } = formData;

    console.log(username, email, password, confirmPassword);

    if (!username || !email || !password || !confirmPassword) {
      alert("Please fill in all fields");
      return;
    }

    if (password !== confirmPassword) {
      alert("Passwords do not match");
      return;
    }

    const name = username;

    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_BASE}/admin/signup`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ name, email, password, role: "admin" }),
      });

      const data = await res.json();

      if (res.ok) {
        alert("Registration successful!");
        router.push("/Admin/login");
      } else {
        alert(data.message || "Registration failed");
      }
    } catch (error) {
      console.error("Registration error:", error);
      alert("Something went wrong. Please try again.");
    }
  };

  return (
    <div className="admin-register-bg d-flex align-items-center justify-content-center vh-100">
      <div className="admin-register-card shadow p-4 rounded">
        <h3 className="text-center mb-4 fw-bold">Admin Signup</h3>
        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <input
              type="text"
              name="username"
              className="form-control"
              placeholder="Full Name"
              onChange={handleChange}
            />
          </div>
          <div className="mb-3">
            <input
              type="email"
              name="email"
              className="form-control"
              placeholder="Email"
              onChange={handleChange}
            />
          </div>
          <div className="mb-3">
            <input
              type="password"
              name="password"
              className="form-control"
              placeholder="Password"
              onChange={handleChange}
            />
          </div>
          <div className="mb-3">
            <input
              type="password"
              name="confirmPassword"
              className="form-control"
              placeholder="Confirm Password"
              onChange={handleChange}
            />
          </div>
          <button
            type="submit"
            className="btn btn-kulfi-yellow w-100 fw-semibold"
          >
            Create Admin Account
          </button>
        </form>
        <div className="text-center mt-3">
          <span className="text-muted small">Already have an account? </span>
          <a href="/Admin/login" className="text-purple small fw-bold">
            Login
          </a>
        </div>
      </div>
    </div>
  );
};

export default AdminRegister;
