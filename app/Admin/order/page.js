"use client";

import { useState, useEffect } from "react";
import Head from "next/head";
import Link from "next/link";
import * as XLSX from "xlsx"; // Excel export
import "bootstrap/dist/css/bootstrap.min.css";

const API_BASE = process.env.NEXT_PUBLIC_API_BASE; // change to your actual backend URL

export default function OrdersPage() {
  const [orders, setOrders] = useState([]);
  const [agentList, setAgentList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedAgents, setSelectedAgents] = useState({});
  const [assigningIndex, setAssigningIndex] = useState(null);

  useEffect(() => {
    const fetchOrdersAndAgents = async () => {
      const token = sessionStorage.getItem("admin_token");
      try {
        const [ordersRes, agentsRes] = await Promise.all([
          fetch(`${API_BASE}/admin/orders`, {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }),
          fetch(`${API_BASE}/agent/all`, {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }),
        ]);
        const ordersData = await ordersRes.json();
        const agentsData = await agentsRes.json();
        setOrders(ordersData.orders || []);
        setAgentList(agentsData || []);
      } catch (error) {
        console.error("Error fetching data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchOrdersAndAgents();
  }, []);

  const handleAssign = async (index) => {
    const agentId = selectedAgents[index];
    const orderId = orders[index]._id || orders[index].orderId;

    if (!agentId) {
      alert("Please select an agent");
      return;
    }

    try {
      const token = sessionStorage.getItem("admin_token");

      const res = await fetch(`${API_BASE}/agent/assign-agent/${orderId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ agentId }),
      });

      const result = await res.json();
      if (res.ok) {
        const updatedOrders = [...orders];
        updatedOrders[index].assignedAgentName =
          agentList.find((a) => a._id === agentId)?.name || "Assigned";
        setOrders(updatedOrders);
        setAssigningIndex(null);
        alert("Agent assigned successfully");
      } else {
        alert(result.message || "Failed to assign agent");
      }
    } catch (error) {
      console.error("Error assigning agent:", error);
      alert("Something went wrong");
    }
  };

  // 🔹 Export to Excel
  const exportToExcel = () => {
    if (orders.length === 0) {
      alert("No data available to export");
      return;
    }

    const worksheetData = orders.map((order) => ({
      "Order ID": order.orderId,
      Product: order.products?.map((p) => p.name).join(", "),
      Vendor: order.vendorNames?.join(", ") || "N/A",
      Customer: order.customerName,
      Price: order.totalPrice,
      Status: order.status,
      Date: new Date(order.date).toLocaleString(),
      "Assigned Agent":
        order.assignedAgentName && order.assignedAgentName !== "N/A"
          ? order.assignedAgentName
          : "Not Assigned",
    }));

    const worksheet = XLSX.utils.json_to_sheet(worksheetData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Orders");

    XLSX.writeFile(workbook, "orders.xlsx");
  };

  const filteredOrders = orders.filter((order) =>
    `${order.orderId} ${order.products
      ?.map((p) => p.name)
      .join(", ")} ${order.vendorNames?.join(", ")} ${order.customerName}`
      .toLowerCase()
      .includes(searchTerm.toLowerCase())
  );

  return (
    <>
      <Head>
        <title>All Orders</title>
      </Head>

      <div className="" style={{ background: "#fef9e7", minHeight: "100vh" }}>
        {/* Top bar */}
        <div className="d-flex justify-content-between align-items-center bg-warning px-3 py-2 shadow-sm">
          <h5 className="mb-0 fw-bold">All Orders</h5>
          <Link
            href="/Admin/dashboards"
            className="text-decoration-none fw-bold text-dark"
          >
            ← Back to Dashboard
          </Link>
        </div>

        {/* Orders Content */}
        <div className="container mt-4">
          <h4 className="fw-bold">Orders List</h4>

          <div className="d-flex flex-column flex-md-row justify-content-between mb-3 gap-2">
            <input
              className="form-control"
              type="text"
              placeholder="Search by product/customer/vendor"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            <button className="btn btn-dark" onClick={exportToExcel}>
              Export Excel
            </button>
          </div>

          {loading ? (
            <p className="text-center mt-5">Loading orders...</p>
          ) : (
            <div className="table-responsive">
              <table className="table table-bordered bg-white table-striped table-hover">
                <thead className="table-warning">
                  <tr>
                    <th>Order ID</th>
                    <th>Product</th>
                    <th>Vendor</th>
                    <th>Customer</th>
                    <th>Price</th>
                    <th>Status</th>
                    <th>Date</th>
                    <th>Assigned Agent</th>
                    <th>Assign Agent</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredOrders.length > 0 ? (
                    filteredOrders.map((order, index) => (
                      <tr key={index}>
                        <td>{order.orderId}</td>
                        <td>
                          {order.products?.map((p, i) => (
                            <div key={i}>{p.name}</div>
                          ))}
                        </td>
                        <td>
                          {order.vendorNames && order.vendorNames.length > 0
                            ? order.vendorNames.join(", ")
                            : "N/A"}
                        </td>
                        <td>{order.customerName}</td>
                        <td>${order.totalPrice}</td>
                        <td>{order.status}</td>
                        <td>{new Date(order.date).toLocaleString()}</td>
                        <td>
                          {order.assignedAgentName &&
                          order.assignedAgentName !== "N/A" ? (
                            order.assignedAgentName
                          ) : (
                            <span className="text-muted">Not assigned</span>
                          )}
                        </td>
                        <td>
                          {order.assignedAgentName &&
                          order.assignedAgentName !== "N/A" ? (
                            <span className="badge bg-success">Assigned</span>
                          ) : assigningIndex === index ? (
                            <div className="d-flex gap-2">
                              <select
                                className="form-select"
                                value={selectedAgents[index] || ""}
                                onChange={(e) =>
                                  setSelectedAgents((prev) => ({
                                    ...prev,
                                    [index]: e.target.value,
                                  }))
                                }
                              >
                                <option value="">Select agent</option>
                                {agentList
                                  .filter((a) => a.isActive)
                                    .map((agent) => {
                                      console.log(agent)
                                      return (
                                        <option
                                          key={agent._id}
                                          value={agent._id}
                                        >
                                          {agent.name} ({agent.vehicleType})
                                        </option>
                                      );
                                  })}
                              </select>
                              <button
                                className="btn btn-sm btn-primary"
                                onClick={() => handleAssign(index)}
                              >
                                Assign
                              </button>
                              <button
                                className="btn btn-sm btn-secondary"
                                onClick={() => setAssigningIndex(null)}
                              >
                                Cancel
                              </button>
                            </div>
                          ) : (
                            <button
                              className="btn btn-sm btn-warning"
                              onClick={() => setAssigningIndex(index)}
                            >
                              Assign Agent
                            </button>
                          )}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="9" className="text-center">
                        No orders found
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
