"use client";

import Link from "next/link";
import { useState, useEffect } from "react";

const API_BASE = "http://localhost:5000/api"; // change as needed

export default function AdminVendorsPage() {
  const [vendors, setVendors] = useState([]);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const vendorsPerPage = 3;
  const token = sessionStorage.getItem("admin_token");

  useEffect(() => {
    const fetchVendors = async () => {
      try {
        const res = await fetch(`${API_BASE}/admin/vendors`, {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
        });
        const data = await res.json();

        if (res.ok) {
          setVendors(data.vendors || []);
        } else {
          console.error("Failed to fetch vendors");
        }
      } catch (err) {
        console.error("Error:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchVendors();
  }, []);

  const filteredVendors = vendors.filter(
    (vendor) =>
      vendor.name.toLowerCase().includes(search.toLowerCase()) ||
      vendor.email.toLowerCase().includes(search.toLowerCase())
  );

  const totalPages = Math.ceil(filteredVendors.length / vendorsPerPage);
  const paginatedVendors = filteredVendors.slice(
    (page - 1) * vendorsPerPage,
    page * vendorsPerPage
  );

  // ✅ CSV Export function with proper date format
  const exportCSV = () => {
    const headers = ["Name", "Email", "Shop", "Status", "Joined"];
    const rows = filteredVendors.map((vendor) => {
      const createdDate = new Date(vendor.createdAt);
      const formattedDate = `${createdDate.getFullYear()}-${String(
        createdDate.getMonth() + 1
      ).padStart(2, "0")}-${String(createdDate.getDate()).padStart(
        2,
        "0"
      )} ${String(createdDate.getHours()).padStart(2, "0")}:${String(
        createdDate.getMinutes()
      ).padStart(2, "0")}:${String(createdDate.getSeconds()).padStart(2, "0")}`;

      console.log(formattedDate);

      return [
        vendor.name,
        vendor.email,
        vendor.shopName,
        vendor.isActive ? "Active" : "In-Active",
        formattedDate, // ✅ fixed
      ];
    });

    let csvContent =
      "data:text/csv;charset=utf-8," +
      [headers, ...rows].map((e) => e.join(",")).join("\n");

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "vendors_list.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div style={{ backgroundColor: "#fefbeb", minHeight: "100vh" }}>
      {/* Header */}
      <div className="bg-warning d-flex justify-content-between align-items-center px-4 py-2">
        <h6 className="m-0 fw-bold">All Vendors</h6>
        <Link
          href="/Admin/dashboards"
          className="text-dark fw-bold text-decoration-none"
        >
          ← Back
        </Link>
      </div>

      <div className="container py-4">
        <h3 className="fw-bold mb-4">Vendors List</h3>

        <div className="d-flex justify-content-between align-items-center mb-3">
          <input
            type="text"
            className="form-control w-50"
            placeholder="Search by name/email"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
          />
          <button className="btn btn-dark ms-2" onClick={exportCSV}>
            Export CSV
          </button>
        </div>

        {loading ? (
          <p>Loading vendors...</p>
        ) : (
          <div className="table-responsive">
            <table className="table table-bordered">
              <thead style={{ backgroundColor: "#f2c401" }}>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Shop</th>
                  <th>Status</th>
                  <th>Joined</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {paginatedVendors.map((vendor, index) => {
                  const createdDate = new Date(vendor.createdAt);
                  const formattedDate = `${createdDate.getFullYear()}-${String(
                    createdDate.getMonth() + 1
                  ).padStart(2, "0")}-${String(createdDate.getDate()).padStart(
                    2,
                    "0"
                  )} ${String(createdDate.getHours()).padStart(
                    2,
                    "0"
                  )}:${String(createdDate.getMinutes()).padStart(
                    2,
                    "0"
                  )}:${String(createdDate.getSeconds()).padStart(2, "0")}`;

                  return (
                    <tr key={index}>
                      <td>{vendor.name}</td>
                      <td>{vendor.email}</td>
                      <td>{vendor.shopName}</td>
                      <td>{vendor.isActive ? "Active" : "In-Active"}</td>
                      <td>{formattedDate}</td>
                      <td>
                        <button className="btn btn-dark btn-sm">Toggle</button>
                      </td>
                    </tr>
                  );
                })}
                {paginatedVendors.length === 0 && (
                  <tr>
                    <td colSpan="6" className="text-center text-muted">
                      No vendors found
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        <div className="mt-3 d-flex gap-2">
          {Array.from({ length: totalPages }, (_, idx) => (
            <button
              key={idx + 1}
              onClick={() => setPage(idx + 1)}
              className={`btn btn-sm ${
                page === idx + 1 ? "btn-warning" : "btn-outline-warning"
              }`}
            >
              {idx + 1}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
