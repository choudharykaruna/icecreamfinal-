"use client";

import React, { useState, useEffect } from "react";
import "bootstrap/dist/css/bootstrap.min.css";

const API_BASE = process.env.NEXT_PUBLIC_API_BASE;  // 🔹 Change to your backend URL

export default function DealsPage() {
  const [deals, setDeals] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [selectedId, setSelectedId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [newDeal, setNewDeal] = useState({
    title: "",
    text: "",
    status: "Active",
    image: "",
  });

  // ✅ Fetch deals from API
  const fetchDeals = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem("admin_token");
      const res = await fetch(`${API_BASE}/deals`, {
        headers: {
          Authorization: `Bearer ${token}`, // send token for secured route
        },
      });
      if (!res.ok) throw new Error("Failed to fetch deals");
      const data = await res.json();
      setDeals(Array.isArray(data) ? data : data.data || []);
    } catch (err) {
      console.error("Error loading deals:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDeals();
  }, []);

  // ✅ Handle input change
  const handleInputChange = (e) => {
    const { name, value, files } = e.target;

    if (name === "image" && files.length > 0) {
      setNewDeal((prev) => ({ ...prev, image: files[0] })); // store File object
    } else {
      setNewDeal((prev) => ({ ...prev, [name]: value }));
    }
  };

  // ✅ Save (Add or Update)
  const handleSave = async () => {
    const token = sessionStorage.getItem("admin_token");
    try {
      const formData = new FormData();
      formData.append("title", newDeal.title);
      formData.append("text", newDeal.text);
      formData.append("status", newDeal.status);
      if (newDeal.image instanceof File) {
        formData.append("image", newDeal.image);
      }

      let res;
      if (editMode) {
        res = await fetch(`${API_BASE}/deals/${selectedId}`, {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${token}`,
          },
          body: formData, // send multipart/form-data
        });
      } else {
        res = await fetch(`${API_BASE}/deals/add`, {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
          body: formData,
        });
      }

      if (!res.ok) throw new Error("Failed to save deal");

      await fetchDeals();
      setNewDeal({ title: "", text: "", status: "Active", image: "" });
      setShowModal(false);
      setEditMode(false);
      setSelectedId(null);
    } catch (err) {
      console.error("Error saving deal:", err);
    }
  };

  // ✅ Edit deal
  const handleEdit = (deal) => {
    setNewDeal({
      title: deal.title,
      text: deal.text,
      status: deal.status,
      image: deal.image,
    });
    setEditMode(true);
    setSelectedId(deal._id || deal.id);
    setShowModal(true);
  };

  // ✅ Delete deal
  const handleDelete = async (id) => {
    const token = localStorage.getItem("admin_token");
    try {
      const res = await fetch(`${API_BASE}/deals/${id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      if (!res.ok) throw new Error("Failed to delete deal");
      fetchDeals();
    } catch (err) {
      console.error("Error deleting deal:", err);
    }
  };

  console.log(deals, "jjj");

  return (
    <div
      className="container-fluid px-0"
      style={{ background: "#fcf8e3", minHeight: "100vh" }}
    >
      <div className="p-4">
        <div className="d-flex flex-column flex-md-row justify-content-between align-items-center mb-3">
          <h4 className="fw-bold mb-3 mb-md-0">Deals Management</h4>
          <button
            className="btn btn-success"
            onClick={() => {
              setShowModal(true);
              setEditMode(false);
              setNewDeal({ title: "", text: "", status: "Active", image: "" });
            }}
          >
            Add Deal
          </button>
        </div>

        {loading ? (
          <p>Loading deals...</p>
        ) : (
          <div className="table-responsive">
            <table className="table table-bordered text-center bg-white">
              <thead className="bg-warning text-dark">
                <tr>
                  <th>Image</th>
                  <th>Title</th>
                  <th>Text</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {deals.length > 0 ? (
                  deals.map((deal) => (
                    <tr key={deal._id || deal.id}>
                      <td>
                        <img
                          src={`${API_BASE}${deal.image}`}
                          alt={deal.title}
                          width="50"
                        />
                      </td>
                      <td>{deal.title}</td>
                      <td>{deal.text}</td>
                      <td
                        className={
                          deal.isActive
                            ? "text-success fw-bold"
                            : "text-danger fw-bold"
                        }
                      >
                        {`${deal.isActive ? "Active" : "Inactive"}`}
                      </td>
                      <td>
                        <button
                          className="btn btn-danger btn-sm me-2 mb-1"
                          onClick={() => handleDelete(deal._id || deal.id)}
                        >
                          Delete
                        </button>
                        <button
                          className="btn btn-primary btn-sm mb-1"
                          onClick={() => handleEdit(deal)}
                        >
                          Edit
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="5">No deals found.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* Modal */}
        {showModal && (
          <div className="modal fade show d-block" tabIndex="-1">
            <div className="modal-dialog">
              <div className="modal-content">
                <div className="modal-header">
                  <h5 className="modal-title">
                    {editMode ? "Edit Deal" : "Add Deal"}
                  </h5>
                  <button
                    type="button"
                    className="btn-close"
                    onClick={() => setShowModal(false)}
                  ></button>
                </div>
                <div className="modal-body">
                  <div className="mb-3">
                    <label className="form-label">Title</label>
                    <input
                      type="text"
                      name="title"
                      className="form-control"
                      value={newDeal.title}
                      onChange={handleInputChange}
                    />
                  </div>
                  <div className="mb-3">
                    <label className="form-label">Description</label>
                    <input
                      type="text"
                      name="text"
                      className="form-control"
                      value={newDeal.text}
                      onChange={handleInputChange}
                    />
                  </div>
                  <div className="mb-3">
                    <label className="form-label">Image</label>
                    <input
                      type="file"
                      name="image"
                      className="form-control"
                      onChange={handleInputChange}
                    />
                  </div>
                  <div className="mb-3">
                    <label className="form-label">Status</label>
                    <select
                      name="status"
                      className="form-select"
                      value={newDeal.status}
                      onChange={handleInputChange}
                    >
                      <option value="Active">Active</option>
                      <option value="Inactive">Inactive</option>
                    </select>
                  </div>
                </div>
                <div className="modal-footer">
                  <button
                    className="btn btn-secondary"
                    onClick={() => setShowModal(false)}
                  >
                    Cancel
                  </button>
                  <button className="btn btn-primary" onClick={handleSave}>
                    Save
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
        {showModal && <div className="modal-backdrop fade show"></div>}
      </div>
    </div>
  );
}
