"use client";

import { useState, useEffect } from "react";
import "./cdashboard.css";

const Dashboard = () => {
    // Dummy data (replace with API later)
    const [customer, setCustomer] = useState(null);
    const [userName, setUserName] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

useEffect(() => {
  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_BASE}/customer/dashboard`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          // if login requires token:
           "Authorization": `Bearer ${sessionStorage.getItem("token")}`,
        },
      });

      if (!res.ok) {
        throw new Error("Failed to fetch dashboard data");
      }

      const data = await res.json();
        setCustomer(data.counts);
        setUserName(data.customerInfo)
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  fetchDashboardData();
}, []);
    
      if (loading) return <p className="loading">Loading dashboard...</p>;
      if (error) return <p className="error">Error: {error}</p>;

    return (
      <div className="dashboard-container">
        <h2>{userName.fullName}, Customer!</h2>

        <div className="dashboard-cards">
          <div className="card">
            <h4>Your Orders</h4>
            <p>{customer.orders}</p>
          </div>

          <div className="card">
            <h4>Wishlist</h4>
            <p>{customer.wishlist}</p>
          </div>

          <div className="card">
            <h4>Wallet</h4>
            <p>₹{userName.walletBalance}</p>
          </div>
        </div>
      </div>
    );
};

export default Dashboard;
