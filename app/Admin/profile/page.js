"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import "bootstrap/dist/css/bootstrap.min.css";
import Link from "next/link";

const API_BASE =process.env.NEXT_PUBLIC_API_BASE; // change to your backend URL

const AdminProfile = () => {
  const router = useRouter();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    otp: "",
  });

  const [otpSent, setOtpSent] = useState(false);
  const [updateMessage, setUpdateMessage] = useState("");
  const [loading, setLoading] = useState(false);

  // ✅ Fetch admin profile on mount
  useEffect(() => {
    const fetchProfile = async () => {
      try {
          const token = sessionStorage.getItem("admin_token");
          console.log(token, 'token');
        const res = await fetch(`${API_BASE}/admin/profile`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await res.json();
        if (res.ok) {
          setFormData((prev) => ({
            ...prev,
            name: data.name,
            email: data.email,
          }));
        } else {
          setUpdateMessage(`❌ ${data.message || "Failed to load profile"}`);
        }
      } catch (err) {
        console.error(err);
        setUpdateMessage("❌ Error loading profile");
      }
    };

    fetchProfile();
  }, []);

  // ✅ Handle input changes
  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setUpdateMessage("");
  };

  // ✅ Send OTP API
  const sendOtp = async () => {
    try {
    //  const token = sessionStorage.getItem("admin_token");
      const res = await fetch(`${API_BASE}/auth/resend-otp`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
       //   Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ email: formData.email }),
      });
      const data = await res.json();
      if (res.ok) {
        setOtpSent(true);
        setUpdateMessage("📩 OTP sent to your email");
      } else {
        setUpdateMessage(`❌ ${data.message || "Failed to send OTP"}`);
      }
    } catch (err) {
      console.error(err);
      setUpdateMessage("❌ Error sending OTP");
    }
  };

  // ✅ Update Profile API
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const token = sessionStorage.getItem("admin_token");
      const res = await fetch(`${API_BASE}/admin/profile`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(formData),
      });

      const data = await res.json();
      if (res.ok) {
        setUpdateMessage("✅ Profile updated successfully.");
        setOtpSent(false);
      } else {
        setUpdateMessage(`❌ ${data.message || "Update failed"}`);
      }
    } catch (err) {
      console.error(err);
      setUpdateMessage("❌ Error updating profile");
    } finally {
      setLoading(false);
    }
  };

  // ✅ Delete Account API
  const handleDelete = async () => {
    if (!confirm("Are you sure you want to delete your account?")) return;

    try {
      const token = sessionStorage.getItem("admin_token");
      const res = await fetch(`${API_BASE}/admin/profile`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        sessionStorage.clear();
        router.replace("/Admin/login");
      } else {
        const data = await res.json();
        setUpdateMessage(`❌ ${data.message || "Delete failed"}`);
      }
    } catch (err) {
      console.error(err);
      setUpdateMessage("❌ Error deleting account");
    }
  };

  // ✅ Logout
  const handleLogout = () => {
    sessionStorage.clear();
    router.replace("/Admin/login");
  };

  return (
    <div className="container py-5">
      <div className="row justify-content-center">
        <div className="col-md-6 col-sm-12">
          <div className="card shadow-sm">
            <div className="card-header bg-warning text-dark text-center fw-bold">
              Admin Profile
            </div>
            <div className="card-body bg-light">
              <h4 className="text-center mb-4">Edit Profile</h4>

              {updateMessage && (
                <div
                  className={`alert ${
                    updateMessage.startsWith("✅")
                      ? "alert-success"
                      : updateMessage.startsWith("📩")
                      ? "alert-info"
                      : "alert-danger"
                  }`}
                >
                  {updateMessage}
                </div>
              )}

              <form onSubmit={handleSubmit}>
                <div className="mb-3">
                  <label className="form-label">Name</label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    className="form-control"
                    required
                  />
                </div>

                <div className="mb-3">
                  <label className="form-label">Email</label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    className="form-control bg-light"
                    required
                //    readOnly
                  />
                </div>

                <div className="mb-3">
                  <label className="form-label">
                    New Password (optional)
                  </label>
                  <input
                    type="password"
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    className="form-control"
                  />
                </div>

                {formData.password && !otpSent && (
                  <div className="mb-3 text-center">
                    <button
                      type="button"
                      onClick={sendOtp}
                      className="btn btn-sm btn-warning"
                    >
                      Send OTP
                    </button>
                  </div>
                )}

                {otpSent && (
                  <div className="mb-3">
                    <label className="form-label">Enter OTP</label>
                    <input
                      type="text"
                      name="otp"
                      value={formData.otp}
                      onChange={handleChange}
                      className="form-control"
                      required
                    />
                  </div>
                )}

                <div className="d-grid gap-2 mb-2">
                  <button
                    type="submit"
                    className="btn btn-warning"
                    disabled={loading}
                  >
                    {loading ? "Updating..." : "Update Profile"}
                  </button>
                </div>

                <div className="d-grid gap-2">
                  <button
                    type="button"
                    onClick={handleDelete}
                    className="btn btn-danger"
                  >
                    Delete Account
                  </button>
                </div>
              </form>
            </div>
          </div>

          <div className="text-center mt-3">
            <Link
              href="/Admin/dashboards"
              className="text-decoration-none me-3"
            >
              ← Back
            </Link>
            <button
              onClick={handleLogout}
              className="btn btn-outline-secondary btn-sm"
            >
              Logout
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminProfile;
