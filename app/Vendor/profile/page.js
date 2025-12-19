"use client";
import React, { useEffect, useState } from "react";
import "bootstrap/dist/css/bootstrap.min.css";
import "./profile.css";
const API_BASE = process.env.NEXT_PUBLIC_API_BASE;
const UpdateProfile = () => {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    file: null,
    shopName: "",
    shopAddress: "",
  });

  const [profilePicUrl, setProfilePicUrl] = useState("");

  useEffect(() => {
    const fetchVendorData = async () => {
      const token = localStorage.getItem("vendorToken");
      if (!token) return alert("Please login");

      try {
        const res = await fetch(`${API_BASE}/vendor/profile`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

          const result = await res.json();
          const data = result;
          console.log(data, 'data');

        if (res.ok) {
          setFormData((prev) => ({
            ...prev,
            name: data.name || "",
            email: data.email || "",
            shopName: data.shopName || "",
            shopAddress: data.shopAddress || "",
          }));
         if (data && data.profilePic) {
           setProfilePicUrl(data.profilePic);
         } else {
           setProfilePicUrl(""); // or set a default image URL
         } // e.g., "/uploads/abc.jpg"
        }
      } catch (err) {
        console.error("Error fetching vendor profile:", err);
        alert("Something went wrong.");
      }
    };

    fetchVendorData();
  }, []);

  const handleChange = (e) => {
    const { name, value, files } = e.target;
    setFormData({
      ...formData,
      [name]: files ? files[0] : value,
    });

    if (name === "file" && files && files[0]) {
      // Show preview of new image
      setProfilePicUrl(URL.createObjectURL(files[0]));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const token = localStorage.getItem("vendorToken");
    if (!token) {
      alert("Please log in again.");
      return;
    }

    const formDataToSend = new FormData();
    formDataToSend.append("name", formData.name);
    formDataToSend.append("email", formData.email);
    if (formData.password) {
      formDataToSend.append("password", formData.password);
    }
    if (formData.file) {
      formDataToSend.append("file", formData.file);
    }
    formDataToSend.append("shopName", formData.shopName);
    formDataToSend.append("shopAddress", formData.shopAddress);

    try {
      const response = await fetch(
        `${API_BASE}/vendor/profile`,
        {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${token}`,
          },
          body: formDataToSend,
        }
        );
        

      const result = await response.json();

      if (response.ok) {
        alert("Profile updated successfully.");
        // Optionally refresh or redirect
      } else {
        alert(result.message || "Failed to update profile.");
      }
    } catch (error) {
      console.error("Profile update error:", error);
      alert("An error occurred while updating profile.");
    }
  };

  return (
    <>
      {/* Top Navbar */}
      <div className="profile-navbar bg-warning d-flex justify-content-between align-items-center px-4 py-2">
        <h5 className="mb-0 fw-bold">Vendor Profile</h5>
        <a
          href="/Vendor/dashboard"
          className="fw-bold text-dark text-decoration-underline"
        >
          ← Back
        </a>
      </div>

      {/* Profile Form */}
      <div className="profile-page d-flex justify-content-center align-items-center py-5">
        <div
          className="profile-card p-4 p-md-5 rounded shadow-sm w-100"
          style={{ maxWidth: "600px", backgroundColor: "#eee7cc" }}
        >
          <h4 className="text-center fw-bold mb-4">Update Profile</h4>

          {/* Image Preview */}
          {profilePicUrl && (
            <div className="text-center mb-3">
              <img
                src={
                  profilePicUrl.startsWith("blob:")
                    ? profilePicUrl
                    : `${API_BASE}${profilePicUrl}`
                }
                alt="Profile"
                className="rounded-circle"
                width={100}
                height={100}
              />
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="mb-3">
              <input
                type="text"
                className="form-control"
                placeholder="Full Name"
                name="name"
                value={formData.name}
                onChange={handleChange}
                required
              />
            </div>
            <div className="mb-3">
              <input
                type="email"
                className="form-control"
                placeholder="Email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                required
              />
            </div>
            <div className="mb-3">
              <input
                type="password"
                className="form-control"
                placeholder="New Password (optional)"
                name="password"
                value={formData.password}
                onChange={handleChange}
              />
            </div>
            <div className="mb-3">
              <input
                type="file"
                className="form-control"
                name="file"
                onChange={handleChange}
              />
            </div>
            <div className="mb-3">
              <input
                type="text"
                className="form-control"
                placeholder="Shop Name (optional)"
                name="shopName"
                value={formData.shopName}
                onChange={handleChange}
              />
            </div>
            <div className="mb-4">
              <input
                type="text"
                className="form-control"
                placeholder="Shop Address (optional)"
                name="shopAddress"
                value={formData.shopAddress}
                onChange={handleChange}
              />
            </div>
            <div className="d-grid mb-3">
              <button type="submit" className="btn btn-warning fw-bold">
                Save Changes
              </button>
            </div>
            <div className="d-grid">
              <button type="button" className="btn btn-danger fw-bold" disabled>
                Delete My Account
              </button>
            </div>
          </form>
        </div>
      </div>
    </>
  );
};

export default UpdateProfile;
