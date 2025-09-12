"use client";
import React, { useState, useEffect } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import "./VendorDashboard.css";

// const dummyChartData = [
//   { month: "Jan", earnings: 1000, orders: 5 },
//   { month: "Feb", earnings: 1500, orders: 8 },
//   { month: "Mar", earnings: 900, orders: 4 },
//   { month: "Apr", earnings: 2000, orders: 10 },
//   { month: "May", earnings: 1800, orders: 7 },
//   { month: "Jun", earnings: 1200, orders: 6 },
// ];

export default function VendorDashboard() {
  const [product, setProduct] = useState({
    name: "",
    description: "",
    price: "",
    image: null,
    category: "",
    calories: "",
    fat: "",
    sugar: "",
    dietary: "",
  });

  const cellStyle = {
    padding: "10px",
    border: "1px solid #ddd",
    fontSize: "14px",
  };

  const [productList, setProductList] = useState([]);
  const [stats, setStats] = useState({
    totalEarnings: 0,
    totalProducts: 0,
    totalOrders: 0,
  });
  const [loading, setLoading] = useState(true);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  const [dummyChartData, setChartData] = useState([]);
  const [selectedProduct, setSelectedProduct] = useState(null);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    file: null,
    shopName: "",
    shopAddress: "",
  });

  const handleInputChange = (e) => {
    const { name, value, files } = e.target;
    setProduct((prev) => ({
      ...prev,
      [name]: files ? files[0] : value,
    }));
  };

  useEffect(() => {
    const fetchVendorData = async () => {
      const token = localStorage.getItem("vendorToken");
      if (!token) return alert("Please login");

      try {
        const res = await fetch("http://localhost:5000/api/vendor/profile", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const result = await res.json();
        const data = result;
        console.log(data, "data");

        if (res.ok) {
          setFormData((prev) => ({
            ...prev,
            name: data.name || "",
            email: data.email || "",
            shopName: data.shopName || "",
            shopAddress: data.shopAddress || "",
          }));
        }
      } catch (err) {
        console.error("Error fetching vendor profile:", err);
        alert("Something went wrong.");
      }
    };

    fetchVendorData();
  }, []);

  useEffect(() => {
    const fetchChartData = async () => {
      try {
        const token = localStorage.getItem("vendorToken"); // 👈 store token in localStorage (or sessionStorage)

        const res = await fetch("http://localhost:5000/api/vendor/chart-data", {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`, // 👈 pass token here
          },
        });

        if (!res.ok) {
          throw new Error("Failed to fetch chart data");
        }

        const data = await res.json();
        console.log(data, "llllllll");
        setChartData(data.ordersCountPerMonth);
      } catch (err) {
        console.error("Error fetching chart data:", err);
      }
    };

    fetchChartData();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!product.name.trim() || !product.price) {
      return alert("Name and price are required.");
    }

    if (!product.image) {
      return alert("Product image is required.");
    }

    console.log(product, "seddsjfgjy");

    const formData = new FormData();
    formData.append("name", product.name.trim());
    formData.append("description", product.description.trim());
    formData.append("price", product.price);
    formData.append("category", product.category);
    formData.append("stock", product.stock ?? 0);
    formData.append("imageFile", product.image); // this will go into `req.file`

    // Flattened nutrition structure
    formData.append("nutrition[calories]", product.calories || "");
    formData.append("nutrition[fat]", product.fat || "");
    formData.append("nutrition[sugar]", product.sugar || "");
    formData.append("nutrition[dietary]", product.dietary || "");

    // Ingredients array
    if (Array.isArray(product.ingredients)) {
      product.ingredients.forEach((item, i) => {
        formData.append(`ingredients[${i}]`, item);
      });
    }
    // for (let [key, value] of formData.entries()) {
    //   console.log(`${key}:`, value);
    // }
    for (let [key, value] of formData.entries()) {
      console.log(key, value);
    }

    try {
      const response = await fetch("http://localhost:5000/api/products/", {
        method: "POST",
        headers: {

          Authorization: `Bearer ${localStorage.getItem("vendorToken")}`,
          // ❌ Do NOT manually set "Content-Type"
        },
        body: formData,
      });

      const data = await response.json();

      if (response.ok) {
        alert("Product added successfully!");
        setProductList((prev) => [...prev, data]);
        setTimeout(() => {
          window.location.reload();
        }, 500);
        // Reset form
      } else {
        alert(data.message || "Failed to add product");
      }
    } catch (error) {
      console.error("Product creation error:", error);
      alert("Server error during product upload");
    }
  };

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const token = localStorage.getItem("vendorToken");
        console.log(token, "token");
        const response = await fetch(
          "http://localhost:5000/api/products/mine",
          {
            headers: {
              Authorization: `Bearer ${localStorage.getItem("vendorToken")}`,
            },
          }
        );
        const data = await response.json();

        if (response.ok) {
          setProductList(data.products || []);
        } else {
          alert(data.message || "Failed to fetch products");
        }
      } catch (error) {
        console.error("Fetch products error:", error);
        alert("Server error while fetching products");
      }
    };

    fetchProducts();
  }, []);
  console.log(productList, "formData");

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const token = localStorage.getItem("vendorToken");
        const res = await fetch("http://localhost:5000/api/vendor/stats", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const data = await res.json();
        if (res.ok) {
          setStats({
            totalEarnings: data.totalEarnings,
            totalProducts: data.totalProducts,
            totalOrders: data.totalOrders,
          });
        } else {
          console.error("Failed to fetch dashboard stats:", data.message);
        }
      } catch (err) {
        console.error("Error fetching stats:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  return (
    <div className="vendor-dashboard">
      <h2>Welcome, {formData.name || "User"}!</h2>
      <p>
        <strong>Shop Name:</strong> {formData.shopName || "Not set"}
        <br />
        {/* <strong>Shop Address:</strong> {formData.shopAddress || "Not set"} */}
      </p>

      {/* <div className="filter-bar">
        <select>
          <option>All Categories</option>
          <option>Stick</option>
          <option>Sandwich</option>
          <option>Bowl</option>
        </select>
      </div> */}

      <h3>Earnings & Orders Chart</h3>
      <div className="chart-container">
        <ResponsiveContainer width="100%" height={250}>
          <LineChart data={dummyChartData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="month" />
            <YAxis yAxisId="left" />
            <YAxis yAxisId="right" orientation="right" />
            <Tooltip />
            <Legend />
            <Line
              yAxisId="left"
              type="monotone"
              dataKey="earnings"
              stroke="#f1c40f"
              name="Monthly Earnings (₹)"
            />
            <Line
              yAxisId="right"
              type="monotone"
              dataKey="orders"
              stroke="#333"
              name="Orders Count"
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      <div className="stats-cards">
        <div className="stat-card">
          <h4>Total Products</h4>
          <p>{stats.totalProducts}</p>
        </div>
        <div className="stat-card">
          <h4>Total Earnings</h4>
          <p>₹{stats.totalEarnings}</p>
        </div>
        <div className="stat-card">
          <h4>Total Orders</h4>
          <p>{stats.totalOrders}</p>
        </div>
      </div>

      <section id="addproduct">
        <h3>Add Product</h3>
        <form className="row g-3" onSubmit={handleSubmit}>
          <div className="col-12 col-md-6">
            <input
              type="text"
              name="name"
              value={product.name}
              onChange={handleInputChange}
              className="form-control"
              placeholder="Product Name"
            />
          </div>

          <div className="col-12 col-md-6">
            <input
              type="text"
              name="description"
              value={product.description}
              onChange={handleInputChange}
              className="form-control"
              placeholder="Description"
            />
          </div>

          <div className="col-12 col-md-6">
            <input
              type="text"
              name="price"
              value={product.price}
              onChange={handleInputChange}
              className="form-control"
              placeholder="Price"
            />
          </div>

          <div className="col-12 col-md-6">
            <input
              type="text"
              name="stock"
              value={product.stock}
              onChange={handleInputChange}
              className="form-control"
              placeholder="Stock Quantity"
            />
          </div>

          <div className="col-12 col-md-6">
            <input
              type="file"
              name="image"
              onChange={handleInputChange}
              className="form-control"
            />
          </div>

          <div className="col-12 col-md-6">
            <select
              name="category"
              value={product.category}
              onChange={handleInputChange}
              className="form-select"
            >
              <option value="">Select Category</option>
              <option value="Stick">Stick</option>
              <option value="Sandwich">Sandwich</option>
              <option value="Bowl">Bowl</option>
            </select>
          </div>

          <div className="col-12 col-md-6">
            <input
              type="text"
              name="calories"
              value={product.calories}
              onChange={handleInputChange}
              className="form-control"
              placeholder="Calories (e.g. 250 kcal)"
            />
          </div>

          <div className="col-12 col-md-6">
            <input
              type="text"
              name="fat"
              value={product.fat}
              onChange={handleInputChange}
              className="form-control"
              placeholder="Fat (e.g. 10g)"
            />
          </div>

          <div className="col-12 col-md-6">
            <input
              type="text"
              name="sugar"
              value={product.sugar}
              onChange={handleInputChange}
              className="form-control"
              placeholder="Sugar (e.g. 15g)"
            />
          </div>

          <div className="col-12 col-md-6">
            <input
              type="text"
              name="dietary"
              value={product.dietary}
              onChange={handleInputChange}
              className="form-control"
              placeholder="Dietary Info (e.g. Vegan)"
            />
          </div>

          <div className="col-12 text-center">
            <button type="submit" className="btn btn-warning fw-bold px-4">
              Add Product
            </button>
          </div>
        </form>
      </section>

      {/* My Products Section */}
      <h3>My Products</h3>

      {productList.length === 0 ? (
        <p>No products found.</p>
      ) : (
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr style={{ backgroundColor: "#fff3cd" }}>
              <th style={cellStyle}>Name</th>
              <th style={cellStyle}>Description</th>
              <th style={cellStyle}>Price</th>
              <th style={cellStyle}>Stock</th> {/* ✅ New column */}
              <th style={cellStyle}>Category</th>
              <th style={cellStyle}>Calories</th>
              <th style={cellStyle}>Fat</th>
              <th style={cellStyle}>Sugar</th>
              <th style={cellStyle}>Dietary Info</th>
              <th style={cellStyle}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {productList.map((item, index) => (
              <tr
                key={index}
                style={{ textAlign: "center", borderBottom: "1px solid #ccc" }}
              >
                <td style={cellStyle}>{item.name}</td>
                <td style={cellStyle}>{item.description}</td>
                <td style={cellStyle}>₹{item.price}</td>
                <td style={cellStyle}>
                  {item.stock || item.quantity || 0}
                </td>{" "}
                {/* ✅ Show stock */}
                <td style={cellStyle}>{item.category}</td>
                <td style={cellStyle}>{item.nutrition?.calories}</td>
                <td style={cellStyle}>{item.nutrition?.fat}</td>
                <td style={cellStyle}>{item.nutrition?.sugar}</td>
                <td style={cellStyle}>{item.nutrition?.dietary}</td>
                <td style={cellStyle}>
                  <button
                    style={{
                      backgroundColor: "#17c3e5",
                      color: "#fff",
                      border: "none",
                      padding: "5px 10px",
                      borderRadius: "4px",
                      marginRight: "5px",
                    }}
                    onClick={() => {
                      setSelectedProduct({ ...item });
                      setShowEditModal(true);
                    }}
                  >
                    Edit
                  </button>
                  <button
                    style={{
                      backgroundColor: "#e74c3c",
                      color: "#fff",
                      border: "none",
                      padding: "5px 10px",
                      borderRadius: "4px",
                    }}
                    onClick={() => {
                      setSelectedProduct(item);
                      setShowDeleteModal(true);
                    }}
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      {/* Edit Modal */}
      {/* Edit Modal */}
      {/* Edit Modal */}
      {selectedProduct && (
        <div
          className={`modal fade ${showEditModal ? "show d-block" : ""}`}
          tabIndex="-1"
          role="dialog"
        >
          <div className="modal-dialog" role="document">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">Edit Product</h5>
                <button
                  type="button"
                  className="close btn"
                  onClick={() => setShowEditModal(false)}
                >
                  ×
                </button>
              </div>

              <div className="modal-body">
                {/* Name */}
                <label htmlFor="editName">Product Name</label>
                <input
                  id="editName"
                  type="text"
                  className="form-control mb-2"
                  value={selectedProduct.name}
                  onChange={(e) =>
                    setSelectedProduct({
                      ...selectedProduct,
                      name: e.target.value,
                    })
                  }
                  placeholder="Enter product name"
                />

                {/* Description */}
                <label htmlFor="editDescription">Description</label>
                <input
                  id="editDescription"
                  type="text"
                  className="form-control mb-2"
                  value={selectedProduct.description}
                  onChange={(e) =>
                    setSelectedProduct({
                      ...selectedProduct,
                      description: e.target.value,
                    })
                  }
                  placeholder="Enter description"
                />

                {/* Price */}
                <label htmlFor="editPrice">Price</label>
                <input
                  id="editPrice"
                  type="number"
                  className="form-control mb-2"
                  value={selectedProduct.price}
                  onChange={(e) =>
                    setSelectedProduct({
                      ...selectedProduct,
                      price: e.target.value,
                    })
                  }
                  placeholder="Enter price"
                />

                <label htmlFor="editStock">Stock</label>
                <input
                  id="editStock"
                  type="number"
                  className="form-control mb-2"
                  value={selectedProduct.stock || selectedProduct.quantity}
                  onChange={(e) =>
                    setSelectedProduct({
                      ...selectedProduct,
                      stock: e.target.value,
                    })
                  }
                  placeholder="Enter stock quantity"
                />

                {/* Category */}
                <label htmlFor="editCategory">Category</label>
                <select
                  id="editCategory"
                  className="form-select mb-2"
                  value={selectedProduct.category}
                  onChange={(e) =>
                    setSelectedProduct({
                      ...selectedProduct,
                      category: e.target.value,
                    })
                  }
                >
                  <option value="">Select Category</option>
                  <option value="Stick">Stick</option>
                  <option value="Sandwich">Sandwich</option>
                  <option value="Bowl">Bowl</option>
                </select>

                {/* Calories */}
                <label htmlFor="editCalories">Calories</label>
                <input
                  id="editCalories"
                  type="text"
                  className="form-control mb-2"
                  value={selectedProduct.nutrition?.calories || ""}
                  onChange={(e) =>
                    setSelectedProduct({
                      ...selectedProduct,
                      nutrition: {
                        ...selectedProduct.nutrition,
                        calories: e.target.value,
                      },
                    })
                  }
                  placeholder="e.g. 250 kcal"
                />

                {/* Fat */}
                <label htmlFor="editFat">Fat</label>
                <input
                  id="editFat"
                  type="text"
                  className="form-control mb-2"
                  value={selectedProduct.nutrition?.fat || ""}
                  onChange={(e) =>
                    setSelectedProduct({
                      ...selectedProduct,
                      nutrition: {
                        ...selectedProduct.nutrition,
                        fat: e.target.value,
                      },
                    })
                  }
                  placeholder="e.g. 10g"
                />

                {/* Sugar */}
                <label htmlFor="editSugar">Sugar</label>
                <input
                  id="editSugar"
                  type="text"
                  className="form-control mb-2"
                  value={selectedProduct.nutrition?.sugar || ""}
                  onChange={(e) =>
                    setSelectedProduct({
                      ...selectedProduct,
                      nutrition: {
                        ...selectedProduct.nutrition,
                        sugar: e.target.value,
                      },
                    })
                  }
                  placeholder="e.g. 15g"
                />

                {/* Dietary Info */}
                <label htmlFor="editDietary">Dietary Info</label>
                <input
                  id="editDietary"
                  type="text"
                  className="form-control mb-2"
                  value={selectedProduct.nutrition?.dietary || ""}
                  onChange={(e) =>
                    setSelectedProduct({
                      ...selectedProduct,
                      nutrition: {
                        ...selectedProduct.nutrition,
                        dietary: e.target.value,
                      },
                    })
                  }
                  placeholder="e.g. Vegan"
                />
              </div>

              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setShowEditModal(false)}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={async () => {
                    const token = localStorage.getItem("vendorToken");
                    const res = await fetch(
                      `http://localhost:5000/api/products/${selectedProduct._id}`,
                      {
                        method: "PUT",
                        headers: {
                          "Content-Type": "application/json",
                          Authorization: `Bearer ${token}`,
                        },
                        body: JSON.stringify(selectedProduct),
                      }
                    );
                    const data = await res.json();
                    if (res.ok) {
                      setProductList((prev) =>
                        prev.map((p) =>
                          p._id === selectedProduct._id ? selectedProduct : p
                        )
                      );
                      setShowEditModal(false);
                      alert("Product updated successfully!");
                    } else {
                      alert(data.message || "Failed to update product");
                    }
                  }}
                >
                  Save Changes
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Delete Modal */}
      {selectedProduct && (
        <div
          className={`modal fade ${showDeleteModal ? "show d-block" : ""}`}
          tabIndex="-1"
          role="dialog"
        >
          <div className="modal-dialog" role="document">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">Confirm Delete</h5>
                <button
                  type="button"
                  className="close btn"
                  onClick={() => setShowDeleteModal(false)}
                >
                  ×
                </button>
              </div>
              <div className="modal-body">
                Are you sure you want to delete{" "}
                <strong>{selectedProduct.name}</strong>?
              </div>
              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setShowDeleteModal(false)}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  className="btn btn-danger"
                  onClick={async () => {
                    const token = localStorage.getItem("vendorToken");
                    const res = await fetch(
                      `http://localhost:5000/api/products/${selectedProduct._id}`,
                      {
                        method: "DELETE",
                        headers: { Authorization: `Bearer ${token}` },
                      }
                    );
                    const data = await res.json();
                    if (res.ok) {
                      setProductList((prev) =>
                        prev.filter((p) => p._id !== selectedProduct._id)
                      );
                      setShowDeleteModal(false);
                      alert("Product deleted successfully!");
                    } else {
                      alert(data.message || "Failed to delete product");
                    }
                  }}
                >
                  Delete
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
