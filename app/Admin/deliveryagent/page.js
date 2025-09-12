"use client";

import { useEffect, useState } from "react";
import { Modal, Button, Form } from "react-bootstrap";
import "bootstrap/dist/css/bootstrap.min.css";

const API_BASE = "http://localhost:5000/api"; // Update as needed
const token = sessionStorage.getItem("admin_token");

export default function DeliveryAgentPage() {
  const [showModal, setShowModal] = useState(false);
  const [agents, setAgents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isEditMode, setIsEditMode] = useState(false);
  const [editingIndex, setEditingIndex] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const token = sessionStorage.getItem("admin_token");

  const [newAgent, setNewAgent] = useState({
    name: "",
    phone: "",
    vehicle: "",
    profilePic: null,
    status: "Available",
  });

  // Fetch agents
  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const res = await fetch(`${API_BASE}/agent/all`, {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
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

    if (token) {
      fetchUsers();
    }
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
      for (const key in newAgent) {
        formData.append(key, newAgent[key]);
      }

      const url = isEditMode
        ? `${API_BASE}/agent/profile` // Adjust if needed
        : `${API_BASE}/agent/profile`;

      const method = isEditMode ? "PUT" : "PUT";

      const res = await fetch(url, {
        method,
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });

      const data = await res.json();

      if (res.ok) {
        if (isEditMode) {
          const updatedAgents = [...agents];
          updatedAgents[editingIndex] = data.user;
          setAgents(updatedAgents);
        } else {
          setAgents([...agents, data.user]);
        }

        handleCloseModal();
      } else {
        alert("Failed to save agent.");
      }
    } catch (err) {
      console.error("Error saving agent:", err);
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
    if (!agent._id) return alert("Cannot delete agent without ID.");

    try {
      const res = await fetch(`${API_BASE}/admin/users/${agent._id}`, {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });

      if (res.ok) {
        const updated = agents.filter((_, i) => i !== index);
        setAgents(updated);
      } else {
        alert("Failed to delete agent.");
      }
    } catch (err) {
      console.error("Error deleting agent:", err);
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
    <div
      style={{
        backgroundColor: "#fefbeb",
        minHeight: "100vh",
        padding: "2rem",
      }}
    >
      <h4 className="fw-bold mb-4">Delivery Agent Management</h4>

      <div className="d-flex justify-content-between align-items-center mb-3">
        <input
          type="text"
          className="form-control w-50"
          placeholder="Search agents..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
        <button
          className="btn btn-success ms-2"
          onClick={() => {
            setIsEditMode(false);
            setShowModal(true);
            setNewAgent({
              name: "",
              phone: "",
              vehicle: "",
              profilePic: null,
              status: "Available",
            });
          }}
        >
          Add Agent
        </button>
      </div>

      <div className="table-responsive">
        <table className="table table-bordered align-middle">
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
              <tr>
                <td colSpan="5" className="text-center">
                  Loading...
                </td>
              </tr>
            ) : agents.length > 0 ? (
                agents
  .filter((agent) =>
    agent.name?.toLowerCase().includes(searchQuery.toLowerCase())
  )
                  .map((agent, idx) => (
                <tr key={idx}>
                  <td>
                    {agent.profilePic ? (
                      <img
                        src={`http://localhost:5000${agent.profilePic}`}
                        alt="Agent"
                        width="40"
                        height="40"
                        className="rounded-circle"
                      />
                    ) : (
                      <div
                        className="bg-danger text-white rounded-circle d-inline-block text-center"
                        style={{ width: 40, height: 40, lineHeight: "40px" }}
                      >
                        {agent.name?.slice(0, 2).toUpperCase()}
                      </div>
                    )}
                  </td>
                  <td>{agent.name}</td>
                  <td>{agent.mobile}</td>
                  <td
                    className={
                      agent.isAvailable ? "text-success" : "text-danger"
                    }
                  >
                    {agent.isAvailable ? "available" : "not available"}
                  </td>
                  <td>
                    <button
                      className="btn btn-danger btn-sm me-2"
                      onClick={() => handleDelete(idx)}
                    >
                      Delete
                    </button>
                    <button
                      className="btn btn-success btn-sm"
                      onClick={() => handleEdit(idx)}
                    >
                      Edit
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="5" className="text-center text-muted">
                  Data not found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {console.log(newAgent, "hhhhh")}

      {/* Modal */}
      <Modal show={showModal} onHide={handleCloseModal} centered>
        <Modal.Header closeButton>
          <Modal.Title>
            {isEditMode ? "Edit Delivery Agent" : "Add Delivery Agent"}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form>
            <Form.Group className="mb-2">
              <Form.Label>Name</Form.Label>
              <Form.Control
                type="text"
                name="name"
                value={newAgent.name}
                onChange={handleChange}
              />
            </Form.Group>
            <Form.Group className="mb-2">
              <Form.Label>Phone</Form.Label>
              <Form.Control
                type="text"
                name="phone"
                value={newAgent.phone}
                onChange={handleChange}
              />
            </Form.Group>
            <Form.Group className="mb-2">
              <Form.Label>Vehicle Type</Form.Label>
              <Form.Control
                type="text"
                name="vehicle"
                value={newAgent.vehicle}
                onChange={handleChange}
              />
            </Form.Group>
            <Form.Group className="mb-2">
              <Form.Label>Photo</Form.Label>
              <Form.Control
                type="file"
                name="profilePic"
                accept="image/*"
                onChange={handleChange}
              />
            </Form.Group>
            <Form.Group className="mb-2">
              <Form.Label>Status</Form.Label>
              <Form.Select
                name="status"
                value={newAgent.status}
                onChange={handleChange}
              >
                <option value="Available">Available</option>
                <option value="Unavailable">Unavailable</option>
              </Form.Select>
            </Form.Group>
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={handleCloseModal}>
            Cancel
          </Button>
          <Button variant="primary" onClick={handleSave}>
            {isEditMode ? "Update" : "Save"}
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
}
