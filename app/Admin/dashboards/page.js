"use client";

import { useEffect, useState } from "react";
const API_BASE = process.env.NEXT_PUBLIC_API_BASE; 
export default function AdminDashboard() {
  const [stats, setStats] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (
      !sessionStorage.getItem("admin_token")
    ) {
      window.location.href = "/Admin/login";
    }
    const fetchStats = async () => {
      try {
        const token = sessionStorage.getItem("admin_token");
        if (!token) {
          console.error("No token found, redirect to login.");
          window.location.href = "/login";
          return;
        }

        const res = await fetch(`${API_BASE}/auth/admin-data`, {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
        });

        console.log("Response status:", res.status);

        // if (res.status === 401) {
        //   console.error("Unauthorized, redirecting to login.");
        //   localStorage.removeItem("admin_token");
        //   window.location.href = "/login";
        //   return;
        // }

        if (!res.ok) {
          throw new Error(`Failed to fetch stats: ${res.statusText}`);
        }

        const data = await res.json();
        console.log("Stats data:", data);

        const statsArray = [
          { label: "Total Users", value: data.stats.totalUsers },
          { label: "Total Vendors", value: data.stats.totalVendors },
          { label: "Total Products", value: data.stats.totalProducts },
          { label: "Total Orders", value: data.stats.totalOrders },
          { label: "Total Revenue", value: `₹${data.stats.totalRevenue}` },
        ];

        setStats(statsArray);
      } catch (error) {
        console.error("Error fetching stats:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  if (loading) {
    return <div className="container py-4">Loading stats...</div>;
  }

  return (
    <div className="container py-4">
      <h4 className="fw-bold mb-4">Welcome, Admin</h4>

      <div className="row g-3">
        {stats.map((item, index) => (
          <div key={index} className="col-6 col-sm-4 col-md-3 col-lg-2">
            <div className="bg-warning bg-opacity-25 rounded p-3 text-center shadow-sm">
              <div className="fw-semibold text-dark mb-1">{item.label}</div>
              <div className="fs-4 fw-bold text-dark">{item.value}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
