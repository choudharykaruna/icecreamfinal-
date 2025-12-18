"use client";

import React, { useState, useEffect } from "react";
import { FaEdit } from "react-icons/fa";
import "./manageaccount.css";

const API_BASE = process.env.NEXT_PUBLIC_API_BASE;

const ManageAccount = () => {
  const [token, setToken] = useState(null);
  const [formData, setFormData] = useState({
    name: "",
    mobile: "",
    email: "",
    dob: "",
    anniversary: "",
    gender: "",
  });

  // ✅ Read sessionStorage ONLY on client
  useEffect(() => {
    const storedToken = sessionStorage.getItem("token");
    setToken(storedToken);
  }, []);

  // Fetch user details
  useEffect(() => {
    if (!token) return;

    const fetchUser = async () => {
      try {
        const res = await fetch(`${API_BASE}/customer/profile`, {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
        });

        const result = await res.json();
        if (result) {
          setFormData(result);
        }
      } catch (err) {
        console.error("Error fetching user:", err);
      }
    };

    fetchUser();
  }, [token]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleUpdate = async () => {
    try {
      const res = await fetch(`${API_BASE}/customer/profile`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(formData),
      });

      const result = await res.json();
      if (result.success) {
        alert("Details updated successfully!");
      } else {
        alert(result.message || "Failed to update details");
      }
    } catch (err) {
      console.error(err);
      alert("Something went wrong");
    }
  };

  if (!token) return null; // prevent SSR mismatch

  return (
    <div className="manage-container">
      <h1>
        Hi, <span className="highlight">{formData.name}!</span>
      </h1>

      <div className="avatar-wrapper">
        <div className="avatar">
          {formData.name ? formData.name.charAt(0).toUpperCase() : "U"}
        </div>
        <button className="edit-btn">
          <FaEdit size={14} />
        </button>
      </div>

      <div className="form-wrapper">
        <input name="name" value={formData.name} onChange={handleChange} />
        <input name="mobile" value={formData.mobile} onChange={handleChange} />
        <input name="email" value={formData.email} onChange={handleChange} />
        <input type="date" name="dob" value={formData.dob} onChange={handleChange} />
        <input type="date" name="anniversary" value={formData.anniversary} onChange={handleChange} />

        <select name="gender" value={formData.gender} onChange={handleChange}>
          <option value="">Select Gender</option>
          <option value="male">Male</option>
          <option value="female">Female</option>
          <option value="other">Other</option>
        </select>

        <button className="update-btn" onClick={handleUpdate}>
          Update
        </button>
      </div>
    </div>
  );
};

export default ManageAccount;
