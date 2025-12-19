"use client";
import { useState, useEffect } from "react";
import Link from "next/link";

const API_BASE = process.env.NEXT_PUBLIC_API_BASE; // change after deploy

export default function AdminUsersPage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [token, setToken] = useState(null);

  // ✅ SAFE: get token only on client
  useEffect(() => {
    const storedToken = sessionStorage.getItem("admin_token");
    setToken(storedToken);
  }, []);

  // ✅ Fetch users only when token exists
  useEffect(() => {
    if (!token) return;

    const fetchUsers = async () => {
      try {
        const res = await fetch(`${API_BASE}/admin/users`, {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
        });

        const data = await res.json();

        if (res.ok) {
          const formatted = data.users.map((user) => ({
            name: user.name,
            email: user.email,
            role: user.role,
            status: user.isActive ? "Active" : "Inactive",
            joined: new Date(user.createdAt).toLocaleDateString(),
          }));
          setUsers(formatted);
        } else {
          setError(data.message || "Failed to fetch users.");
        }
      } catch (err) {
        console.error("Fetch error:", err);
        setError("Server error. Try again later.");
      } finally {
        setLoading(false);
      }
    };

    fetchUsers();
  }, [token]);

  const filteredUsers = users.filter(
    (user) =>
      user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const exportToCSV = () => {
    const csv =
      "Name,Email,Role,Status,Joined\n" +
      filteredUsers
        .map(
          (u) => `${u.name},${u.email},${u.role},${u.status},${u.joined}`
        )
        .join("\n");

    const blob = new Blob([csv], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "users.csv";
    a.click();
    window.URL.revokeObjectURL(url);
  };

  return (
    <div
      className="users-page"
      style={{ backgroundColor: "#fffadbff", minHeight: "100vh" }}
    >
      {/* Header */}
      <div className="bg-warning d-flex justify-content-between align-items-center px-4 py-2">
        <h6 className="m-0 fw-bold">All Users</h6>
        <Link
          href="/Admin/dashboards"
          className="text-dark text-decoration-none fw-bold"
        >
          ← Back
        </Link>
      </div>

      <div className="container py-4">
        <h4 className="fw-bold mb-3">Users List</h4>

        <div className="d-flex justify-content-between align-items-center mb-3">
          <input
            type="text"
            className="form-control w-50"
            placeholder="Search by name/email"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <button
            className="btn btn-dark ms-2"
            onClick={exportToCSV}
            style={{ whiteSpace: "nowrap" }}
          >
            Export CSV
          </button>
        </div>

        {loading ? (
          <p className="text-muted">Loading users...</p>
        ) : error ? (
          <p className="text-danger">{error}</p>
        ) : (
          <div className="table-responsive">
            <table className="table table-bordered table-striped">
              <thead className="bg-warning text-dark">
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Status</th>
                  <th>Joined</th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.length > 0 ? (
                  filteredUsers.map((user, idx) => (
                    <tr key={idx}>
                      <td>{user.name}</td>
                      <td>{user.email}</td>
                      <td>{user.role}</td>
                      <td>{user.status}</td>
                      <td>{user.joined}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="5" className="text-center text-muted">
                      No users found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* ✅ PAGINATION SECTION (RESTORED) */}
        <div className="d-flex justify-content-center align-items-center gap-2 mt-3">
          <button className="btn btn-dark btn-sm" disabled>
            Previous
          </button>
          <span>Page 1 of 1</span>
          <button className="btn btn-dark btn-sm" disabled>
            Next
          </button>
        </div>
      </div>
    </div>
  );
}
