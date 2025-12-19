"use client";

import React, { useEffect, useState } from "react";
import "./order.css";

const VendorOrders = () => {
  const [orders, setOrders] = useState([]);
  const [dateFilter, setDateFilter] = useState("All Dates");

  const calculateDateRange = (filter) => {
    const today = new Date();
    let startDate, endDate;

    switch (filter) {
      case "Today":
        startDate = new Date();
        startDate.setHours(0, 0, 0, 0);
        endDate = new Date();
        endDate.setHours(23, 59, 59, 999);
        break;

      case "Last 7 Days":
        startDate = new Date();
        startDate.setDate(today.getDate() - 6);
        startDate.setHours(0, 0, 0, 0);
        endDate = new Date();
        endDate.setHours(23, 59, 59, 999);
        break;

      default:
        return null; // no filtering
    }

    return {
      startDate: startDate.toISOString(),
      endDate: endDate.toISOString(),
    };
  };

  const fetchOrders = async () => {
    try {
      const url = new URL(`${process.env.NEXT_PUBLIC_API_BASE}/vendor/orders`);
      const dateRange = calculateDateRange(dateFilter);

      if (dateRange) {
        url.searchParams.append("startDate", dateRange.startDate);
        url.searchParams.append("endDate", dateRange.endDate);
      }

      const token = localStorage.getItem("vendorToken");
      if (!token) {
        alert("Vendor token missing. Please log in again.");
        return;
      }

      const response = await fetch(url.toString(), {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();
      if (response.ok) {
        setOrders(data.orders || []);
      } else {
        alert(data.message || "Failed to fetch orders");
      }
    } catch (error) {
      console.error("Error fetching orders:", error);
      alert("Server error while fetching orders.");
    }
  };

  useEffect(() => {
    fetchOrders();
  }, [dateFilter]);

  return (
    <div className="vendor-orders">
      <div className="header-bar d-flex justify-content-between align-items-center px-3 py-2">
        <h4 className="fw-bold m-0">Vendor Orders</h4>
        <a
          href="/Vendor/dashboard"
          className="text-dark text-decoration-underline"
        >
          ← Back
        </a>
      </div>

      <div className="container py-4">
        <div className="row mb-3 justify-content-between align-items-center">
          <div className="col-md-3 col-12 mb-2 mb-md-0">
            <select
              className="form-select"
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
            >
              <option>All Dates</option>
              <option>Today</option>
              <option>Last 7 Days</option>
            </select>
          </div>

          <div className="col-md-4 col-12 mb-2 mb-md-0 text-center">
            <button className="btn btn-outline-dark w-100">
              Mark Selected as Delivered
            </button>
          </div>

          <div className="col-md-3 col-12 text-md-end text-center">
            <button className="btn btn-outline-dark">Export CSV</button>
          </div>
        </div>

        <div className="table-responsive">
          <table className="table table-bordered table-hover text-center custom-table">
            <thead className="table-warning">
              <tr>
                <th>
                  <input type="checkbox" />
                </th>
                <th>Order ID</th>
                <th>Product</th>
                <th>Customer</th>
                <th>Qty</th>
                <th>Date</th>
                <th>Status</th>
                <th>Payment</th>
                <th>Price</th>
                <th>Actions</th>
                <th>Assign Agent</th>
              </tr>
            </thead>
            <tbody>
              {orders.length > 0 ? (
                orders.map((order) => (
                  <tr key={order._id || order.orderId}>
                    <td>
                      <input type="checkbox" />
                    </td>
                    <td>{order.orderId}</td>
                    <td>
                      {order.orderItems.map((item, i) => (
                        <div key={i}>{item.product?.name || item.product}</div>
                      ))}
                    </td>
                    <td>{order.billingDetails?.fullName}</td>
                    <td>
                      {order.orderItems.reduce(
                        (sum, item) => sum + item.qty,
                        0
                      )}
                    </td>
                    <td>{new Date(order.createdAt).toLocaleDateString()}</td>
                    <td>
                      <span
                        className={`badge ${
                          order.deliveryStatus === "delivered"
                            ? "bg-success"
                            : "bg-warning"
                        }`}
                      >
                        {order.deliveryStatus}
                      </span>
                    </td>
                    <td>{order.paymentStatus}</td>
                    <td>₹{order.totalPrice}</td>
                    <td>
                      <button className="btn btn-sm btn-info">View</button>
                    </td>
                    <td>
                      <button className="btn btn-sm btn-secondary">
                        Assign
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="11" className="text-muted py-4">
                    No orders found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default VendorOrders;
