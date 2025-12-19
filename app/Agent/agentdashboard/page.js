"use client";

import { useEffect, useState } from "react";

import Head from "next/head";

import "bootstrap/dist/css/bootstrap.min.css";

export default function AgentDashboard() {
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const [agentName, setAgentName] = useState("Agent");

  const [loading, setLoading] = useState(false);

  const [error, setError] = useState(null);

  const [selectedStatus, setSelectedStatus] = useState('');

  const [orders, setOrders] = useState([]);

  const [history, setHistory] = useState(null);

  const [agentProfile, setAgentProfile] = useState(null);

  const [isAvailable, setIsAvailable] = useState(true);

  const [view, setView] = useState("orders"); // active page

  // Replace with your API base

  const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE;

  useEffect(() => {
          if (
        !localStorage.getItem("agentToken")) {
        window.location.href = "/Agent/agentlogin";
      };
    (async () => {
      const token = localStorage.getItem("agentToken");
      if (!token) {
        throw new Error("No token found, please log in again");
      }

      const res = await fetch(`${API_BASE_URL}/agent/profile`, {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`, // ✅ added authorization
        },
      });

      if (!res.ok) throw new Error("Failed to load profile");

      const data = await res.json();
      setAgentProfile(data);
      setAgentName(data.name);
    })();

    loadAssignedOrders();
  }, []);

  const loadAssignedOrders = async () => {
    try {
      setLoading(true);
      setView("orders");

      // Get token from localStorage
      const token = localStorage.getItem("agentToken");

      const res = await fetch(`${API_BASE_URL}/agent/orders`, {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`, // Attach token here
        },
      });

      if (!res.ok) throw new Error("Failed to load orders");

      const data = await res.json();
      setOrders(data || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  
    const updateStatus = async (order) => {
      try {
        const token = localStorage.getItem("agentToken");
        const res = await fetch(`${API_BASE_URL}/agent/orders/${order._id}`, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ status: selectedStatus.toLowerCase() }),
        });

        if (!res.ok) throw new Error("Failed to update status");
        const data = await res.json();

        // ✅ Update local state so UI refreshes
        // setOrders((prev) =>
        //   prev.map((o) => (o._id === order._id ? data.order : o))
        // );

        alert("✅ Status updated successfully!");
        loadAssignedOrders();
      } catch (err) {
        console.error("Update status error:", err);
        alert("❌ Failed to update status");
      }
    };


  const handleUpdateProfile = async () => {
    try {
      const token = localStorage.getItem("agentToken");
      if (!token) {
        alert("No token found, please log in again");
        return;
      }

      const res = await fetch(`${API_BASE_URL}/agent/profile`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(agentProfile), // send updated profile
      });

      if (res.ok) {
        const updated = await res.json();
        setAgentProfile(updated); // update state
        setAgentName(updated.name);
        alert("✅ Profile updated successfully!");
      } else {
        alert("❌ Failed to update profile");
      }
    } catch (err) {
      console.error("Update profile error:", err);
      alert("⚠️ Something went wrong");
    }
  };


  const loadHistory = async () => {
    try {
      setLoading(true);
      setView("history");

      const token = localStorage.getItem("agentToken");
      if (!token) {
        throw new Error("No token found, please log in again");
      }

      const res = await fetch(`${API_BASE_URL}/agent/history`, {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`, // ✅ added authorization
        },
      });

      if (!res.ok) throw new Error("Failed to load history");

      const data = await res.json();
      setHistory(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const loadProfile = async () => {
    try {
      setLoading(true);
      setView("profile");

      const token = localStorage.getItem("agentToken");
      if (!token) {
        throw new Error("No token found, please log in again");
      }

      const res = await fetch(`${API_BASE_URL}/agent/profile`, {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`, // ✅ added authorization
        },
      });

      if (!res.ok) throw new Error("Failed to load profile");

      const data = await res.json();
      setAgentProfile(data);
      setAgentName(data.name);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const contactSupport = () => {
    setView("support");
  };

  const toggleAvailability = async () => {
    try {
      const token = localStorage.getItem("agentToken");
      if (!token) {
        console.error("No token found");
        return;
      }

      const newStatus = !isAvailable; // ✅ compute first

      const res = await fetch(`${API_BASE_URL}/agent/availability`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ available: newStatus }),
      });

      if (res.ok) {
        setIsAvailable(newStatus); // ✅ update state only after success
      } else {
        console.error("Failed to update availability");
      }
    } catch (err) {
      console.error("Error toggling availability:", err);
    }
  };

  const logout = () => {
    alert("Logging out...");

    // You can clear tokens and redirect here
  };

  return (
    <>
      <Head>
        <title>Agent Dashboard - KulfiWala</title>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </Head>

      {/* Sidebar */}
      <div
        className="sidebar bg-light position-fixed top-0 start-0 h-100"
        style={{
          width: sidebarOpen ? "250px" : "0",

          overflowX: "hidden",

          transition: "0.4s",

          zIndex: 1000,
        }}
      >
        <a
          href="#orders"
          className="d-block py-2 text-dark text-decoration-none"
          onClick={loadAssignedOrders}
        >
          📦 My Orders
        </a>
        <a
          href="#availability"
          className="d-block py-2 text-dark text-decoration-none"
          onClick={toggleAvailability}
        >
          {isAvailable ? "🟢 Available" : "🔴 Unavailable"}
        </a>
        <a
          href="#history"
          className="d-block py-2 text-dark text-decoration-none"
          onClick={loadHistory}
        >
          📜 History & Earnings
        </a>
        <a
          href="#profile"
          className="d-block py-2 text-dark text-decoration-none"
          onClick={loadProfile}
        >
          👤 Edit Profile
        </a>
        <a
          href="#support"
          className="d-block py-2 text-dark text-decoration-none"
          onClick={contactSupport}
        >
          📞 Contact Support
        </a>
        <a
          href="/Agent/agentlogin"
          className="d-block py-2 text-danger fw-bold text-decoration-none"
          onClick={logout}
        >
          🚪 Logout
        </a>
        <a
          href="javascript:void(0)"
          className="position-absolute top-0 end-0 p-3 fs-3 text-dark text-decoration-none"
          onClick={() => setSidebarOpen(false)}
        >
          &times;
        </a>
      </div>

      {/* Header */}
      <header className="bg-light d-flex justify-content-between align-items-center p-3">
        <div className="fw-bold">
          <button
            className="btn btn-link text-dark fs-4 me-2 text-decoration-none"
            onClick={() => setSidebarOpen(true)}
          >
            ☰
          </button>
          Agent Dashboard
        </div>
        <div>Welcome, {agentName}!</div>
      </header>

      {/* Main Content */}
      <main
        className="container p-4"
        style={{ marginLeft: sidebarOpen ? "250px" : "0", transition: "0.4s" }}
      >
        {loading && <p>Loading...</p>}

        {error && <p className="text-danger">{error}</p>}

        {/* Orders View */}

        {view === "orders" &&
          orders &&
          orders.map((order) => (
            <div
              key={order._id}
              className="order-card p-3 mb-3 bg-white rounded shadow-sm"
            >
              <h3>Order ID: {order._id}</h3>
              <p>
                <strong>Customer:</strong> {order.billingDetails.fullName}
              </p>
              <p>
                <strong>Address:</strong> {order.billingDetails.address}
              </p>
              <p>
                <strong>Price:</strong> ₹{order.totalPrice}
              </p>
              <p>
                <strong>Status:</strong> {order.deliveryStatus}
              </p>
              <button className="btn btn-warning btn-sm me-2">
                Start Navigation
              </button>
              <select
                className="form-select form-select-sm d-inline w-auto"
                onChange={(e) => setSelectedStatus(e.target.value)}
              >
                <option>Out for Delivery</option>
                <option>Delivered</option>
                <option>Cancelled</option>
              </select>
              <button
                className="btn btn-warning btn-sm ms-2"
                onClick={() => updateStatus(order)}
              >
                Update Status
              </button>
            </div>
          ))}

        {/* History View */}

        {view === "history" && history && (
          <div className="section">
            <h2>Delivery History</h2>
            <p>Total Deliveries: {history.total}</p>
            <p>Earnings: ₹{history.earnings}</p>
          </div>
        )}

        {/* Profile View */}

        {view === "profile" && agentProfile && (
          <div className="section">
            <h2 className="mb-3">Edit Profile</h2>
            <div
              className="bg-white p-4 rounded shadow-sm mx-auto"
              style={{ maxWidth: "500px" }}
            >
              <div className="text-center mb-3">
                <img
                  src={agentProfile.profilePic}
                  alt="Profile Pic"
                  className="rounded-circle"
                  style={{
                    width: "100px",
                    height: "100px",
                    objectFit: "cover",
                  }}
                />
              </div>

              <div className="mb-3">
                <label className="form-label fw-bold">Full Name</label>
                <input
                  type="text"
                  value={agentProfile.name}
                  onChange={(e) =>
                    setAgentProfile({ ...agentProfile, name: e.target.value })
                  }
                  className="form-control"
                />
              </div>

              <div className="mb-3">
                <label className="form-label fw-bold">Phone Number</label>
                <input
                  type="text"
                  value={agentProfile.mobile}
                  onChange={(e) =>
                    setAgentProfile({ ...agentProfile, mobile: e.target.value })
                  }
                  className="form-control"
                />
              </div>

              <div className="mb-3">
                <label className="form-label fw-bold">Vehicle Type</label>
                <input
                  type="text"
                  value={agentProfile.vehicleType}
                  onChange={(e) =>
                    setAgentProfile({
                      ...agentProfile,
                      vehicleType: e.target.value,
                    })
                  }
                  className="form-control"
                />
              </div>

              <button
                className="btn btn-warning w-100"
                onClick={handleUpdateProfile}
              >
                💾 Save Changes
              </button>
            </div>
          </div>
        )}

        {/* Support View */}

        {view === "support" && (
          <div className="section">
            <h2>Contact Support</h2>
            <p>
              <strong>Call:</strong>{" "}
              <a href="tel:+918888888888">+91-88888-88888</a>
            </p>
            <p>
              <strong>Chat:</strong>{" "}
              <a href="mailto:support@kulfiwala.com">support@kulfiwala.com</a>
            </p>
          </div>
        )}
      </main>
    </>
  );
}
