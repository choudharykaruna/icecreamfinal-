"use client";
import React, { useState, useEffect } from "react";
import "./myorder.css";

const MyOrders = () => {
  const [activeTab, setActiveTab] = useState("All");
  const [orders, setOrders] = useState([]); // API orders
  const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    
    
    useEffect(() => {
      const token = sessionStorage.getItem("token"); // or localStorage
      const fetchOrders = async () => {
        try {
          setLoading(true);
          setError("");

          // 👉 Replace with your actual API endpoint
          const res = await fetch(`${process.env.NEXT_PUBLIC_API_BASE}/orders`, {
            method: "GET",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`, // if auth is needed
            },
          });

          if (!res.ok) {
            throw new Error("Failed to fetch orders");
          }

          const data = await res.json();
          setOrders(data || []); // assume API returns { orders: [...] }
        } catch (err) {
          setError(err.message);
        } finally {
          setLoading(false);
        }
      };

      fetchOrders();
    }, []);

  // Filter based on tab
  const filteredOrders = orders.filter((order) => {
    if (activeTab === "All") return true;
    if (activeTab === "Delivered") return order.deliveryStatus === "delivered";
    if (activeTab === "Ongoing") return order.deliveryStatus === "processing";
    return true;
  });

  return (
    <div className="orders-container">
     <h2>{filteredOrders[0]?.billingDetails?.fullName || "Customer"}, Customer!</h2>
      <h4>Your Orders</h4>

      {/* Tabs */}
      <div className="tabs">
        {["All", "Delivered", "Ongoing"].map((tab) => (
          <button
            key={tab}
            className={`tab-btn ${activeTab === tab ? "active" : ""}`}
            onClick={() => setActiveTab(tab)}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Loading / Error / Orders */}
      {loading ? (
        <p className="loading">Loading orders...</p>
      ) : error ? (
        <p className="error">{error}</p>
      ) : filteredOrders.length === 0 ? (
        <p className="no-orders">No orders found.</p>
      ) : (
        filteredOrders.map((order, index) => (
          <div className="order-card" key={index}>
            <div className="order-header">
              <p>
                <strong>Order ID:</strong> {order.id}
              </p>
              <p>
                <strong>Total:</strong> ₹{order.totalPrice}
              </p>
            </div>

            <div className="order-header">
              <p>
                <strong>Date:</strong>{" "}
                {new Date(order.createdAt).toLocaleDateString()}
              </p>
              <p>
                <strong>Payment:</strong> {order.paymentStatus}
              </p>
            </div>

            <p>
              <strong>Status:</strong>{" "}
              <span
                className={`status ${
                  order.deliveryStatus === "delivered" ? "delivered" : "ongoing"
                }`}
              >
                {order.deliveryStatus}
              </span>
            </p>

            <p>
              <strong>Items:</strong>
            </p>
            <ul>
              {order.orderItems?.map((item, i) => (
                <li key={i}>
                  {item.product?.name || ""} × {item.qty}
                </li>
              ))}
            </ul>

            <div className="order-actions">
              <button className="track-btn">Track Order</button>
              <button className="repeat-btn">Repeat Order</button>
            </div>
          </div>
        ))
      )}
    </div>
  );
};

export default MyOrders;
