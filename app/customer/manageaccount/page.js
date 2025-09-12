"use client";
import React, { useState, useEffect } from "react";
import { FaEdit } from "react-icons/fa";
import "./manageaccount.css";

const API_BASE = "http://localhost:5000/api"; // <-- replace with your API base URL
const token = sessionStorage.getItem("token"); // assuming you store token in localStorage

const ManageAccount = () => {
  const [formData, setFormData] = useState({
    name: "",
    mobile: "",
    email: "",
    dob: "",
    anniversary: "",
    gender: "",
  });

  console.log(token, "token");

  // Fetch user details when page loads
  useEffect(() => {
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
          setFormData(result); // assuming API returns { success: true, data: { ...user } }
        }
      } catch (err) {
        console.error("Error fetching user:", err);
      }
    };

    if (token) fetchUser();
  }, []);

  // Handle input change
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  // Update user profile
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
      console.error("Error updating user:", err);
      alert("Something went wrong");
    }
  };

  return (
    <div className="manage-container">
      <h1>
        , <span className="highlight">{formData.name}!</span>
      </h1>

      {/* Profile Avatar */}
      <div className="avatar-wrapper">
        <div className="avatar">
          {formData.name ? formData.name.charAt(0).toUpperCase() : "U"}
        </div>
        <button className="edit-btn">
          <FaEdit size={14} />
        </button>
      </div>

      {/* Form */}
      <div className="form-wrapper">
        <div className="form-group">
          <label>Name</label>
          <input
            type="text"
            name="name"
            value={formData.name}
            onChange={handleChange}
          />
        </div>

        <div className="form-group">
          <label>Mobile</label>
          <input
            type="text"
            name="mobile"
            value={formData.mobile}
            onChange={handleChange}
          />
        </div>

        <div className="form-group">
          <label>Email</label>
          <input
            type="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
          />
        </div>

        <div className="form-group">
          <label>Date of Birth</label>
          <input
            type="date"
            name="dob"
            value={formData.dob}
            onChange={handleChange}
          />
        </div>

        <div className="form-group">
          <label>Anniversary</label>
          <input
            type="date"
            name="anniversary"
            value={formData.anniversary}
            onChange={handleChange}
          />
        </div>

        <div className="form-group">
          <label>Gender</label>
          <select name="gender" value={formData.gender} onChange={handleChange}>
            <option value="">Select Gender</option>
            <option value="male">Male</option>
            <option value="female">Female</option>
            <option value="other">Other</option>
          </select>
        </div>

        <button className="update-btn" onClick={handleUpdate}>
          Update
        </button>
      </div>
    </div>
  );
};

export default ManageAccount;
