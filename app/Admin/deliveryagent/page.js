"use client";

import { useEffect, useState } from "react";
import { Modal, Button, Form } from "react-bootstrap";
import "bootstrap/dist/css/bootstrap.min.css";

const API_BASE = process.env.NEXT_PUBLIC_API_BASE;
 // change later to Render backend URL

export default function DeliveryAgentPage() {
  const [token, setToken] = useState(null);

  const [showModal, setShowModal] = useState(false);
  const [agents, setAgents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isEditMode, setIsEditMode] = useState(false);
  const [editingIndex, setEditingIndex] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");

  const [newAgent, setNewAgent] = useState({
    name: "",
    phone: "",
    vehicle: "",
    profilePic: null,
    status: "Available",
  });

  // ✅ SAFE: sessionStorage only in browser
  useEffect(() => {
    const storedToken = sessionStorage.getItem("admin_token");
    setToken(storedToken);
  }, []);

  // Fetch agents
  useEffect(() => {
    if (!token) return;

    const fetchUsers = async () => {
      try {
        const res = await fetch(`${API_BASE}/agent/all`, {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const data = await res.json();

        if (res.ok) {
          setAgents(data);
        } else {
          console.error("Failed to fetch agents", data.message);
        }
      } catch (err) {
        console.error("Fetch error:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchUsers();
  }, [token]);

  const handleChange = (e) => {
    const { name, value, files } = e.target;
    setNewAgent({
      ...newAgent,
      [name]: files ? files[0] : value,
    });
  };

  const handleSave = async () => {
    try {
      const formData = new FormData();
      Object.keys(newAgent).forEach((key) =>
        formData.append(key, newAgent[key])
      );

      const res = await fetch(`${API_BASE}/agent/profile`, {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });

      const data = await res.json();

      if (res.ok) {
        if (isEditMode) {
          const updated = [...agents];
          updated[editingIndex] = data.user;
          setAgents(updated);
        } else {
          setAgents([...agents, data.user]);
        }
        handleCloseModal();
      } else {
        alert("Failed to save agent");
      }
    } catch (err) {
      console.error("Save error:", err);
    }
  };

  const handleEdit = (index) => {
    const agent = agents[index];

    setNewAgent({
      name: agent.name || "",
      phone: agent.mobile || "",
      vehicle: agent.vehicle || "",
      profilePic: null,
      status: agent.isAvailable ? "Available" : "Unavailable",
    });

    setIsEditMode(true);
    setEditingIndex(index);
    setShowModal(true);
  };

  const handleDelete = async (index) => {
    const agent = agents[index];
    if (!agent?._id) return;

    try {
      const res = await fetch(`${API_BASE}/admin/users/${agent._id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (res.ok) {
        setAgents(agents.filter((_, i) => i !== index));
      } else {
        alert("Delete failed");
      }
    } catch (err) {
      console.error("Delete error:", err);
    }
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setNewAgent({
      name: "",
      phone: "",
      vehicle: "",
      profilePic: null,
      status: "Available",
    });
    setIsEditMode(false);
    setEditingIndex(null);
  };

  return (
    <div style={{ background: "#fefbeb", minHeight: "100vh", padding: "2rem" }}>
      <h4 className="fw-bold mb-4">Delivery Agent Management</h4>

      <div className="d-flex mb-3">
        <input
          className="form-control w-50"
          placeholder="Search agents..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
        <button
          className="btn btn-success ms-2"
          onClick={() => setShowModal(true)}
        >
          Add Agent
        </button>
      </div>

      <table className="table table-bordered">
        <thead className="bg-warning">
          <tr>
            <th>Image</th>
            <th>Name</th>
            <th>Phone</th>
            <th>Status</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          {loading ? (
            <tr><td colSpan="5">Loading...</td></tr>
          ) : agents.length ? (
            agents
              .filter(a =>
                a.name?.toLowerCase().includes(searchQuery.toLowerCase())
              )
              .map((a, i) => (
                <tr key={i}>
                  <td>{a.name?.slice(0, 2).toUpperCase()}</td>
                  <td>{a.name}</td>
                  <td>{a.mobile}</td>
                  <td>{a.isAvailable ? "Available" : "Unavailable"}</td>
                  <td>
                    <button
                      className="btn btn-danger btn-sm me-2"
                      onClick={() => handleDelete(i)}
                    >
                      Delete
                    </button>
                    <button
                      className="btn btn-success btn-sm"
                      onClick={() => handleEdit(i)}
                    >
                      Edit
                    </button>
                  </td>
                </tr>
              ))
          ) : (
            <tr><td colSpan="5">No data</td></tr>
          )}
        </tbody>
      </table>

      <Modal show={showModal} onHide={handleCloseModal} centered>
        <Modal.Header closeButton>
          <Modal.Title>
            {isEditMode ? "Edit Agent" : "Add Agent"}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form>
            <Form.Control
              className="mb-2"
              name="name"
              placeholder="Name"
              value={newAgent.name}
              onChange={handleChange}
            />
            <Form.Control
              className="mb-2"
              name="phone"
              placeholder="Phone"
              value={newAgent.phone}
              onChange={handleChange}
            />
            <Form.Control
              className="mb-2"
              name="vehicle"
              placeholder="Vehicle"
              value={newAgent.vehicle}
              onChange={handleChange}
            />
            <Form.Control
              className="mb-2"
              type="file"
              name="profilePic"
              onChange={handleChange}
            />
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button onClick={handleCloseModal}>Cancel</Button>
          <Button onClick={handleSave}>
            {isEditMode ? "Update" : "Save"}
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
}
