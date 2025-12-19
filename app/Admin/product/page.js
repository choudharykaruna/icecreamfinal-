"use client";
import React, { useState, useEffect } from "react";
import "bootstrap/dist/css/bootstrap.min.css";
import Link from "next/link";

const API_BASE = process.env.NEXT_PUBLIC_API_BASE; // 🔹 Change this to your backend URL

export default function VendorProductsPage() {
  const [products, setProducts] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(false);

  // ✅ Fetch products from API
  const fetchProducts = async () => {
    try {
      setLoading(true);
      const res = await fetch(`${API_BASE}/products`);
      if (!res.ok) throw new Error("Failed to fetch products");

      const data = await res.json();
      // Handle both cases: API returns array OR { data: [...] }
      const productArray = Array.isArray(data) ? data : data.data || [];
      setProducts(productArray);
    } catch (err) {
      console.error("Error fetching products:", err);
      setProducts([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  // ✅ Delete product
  const handleDelete = async (id) => {
    try {
      const token = sessionStorage.getItem("admin_token"); // or localStorage if you saved it there

      const res = await fetch(`${API_BASE}/products/${id}`, {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`, // 🔑 pass token here
        },
      });

      if (!res.ok) throw new Error("Failed to delete product");

      setProducts(products.filter((p) => p._id !== id));
    } catch (err) {
      console.error("Error deleting product:", err);
    }
  };


  // ✅ Export CSV
  const handleExportCSV = () => {
    const headers = ["Name", "Vendor", "Category", "Price", "Created"];
    const rows = products.map((p) => [
      p.name,
      p.vendor?.name || "N/A",
      p.category,
      p.price,
      new Date(p.createdAt).toLocaleDateString(),
    ]);

    let csvContent =
      "data:text/csv;charset=utf-8," +
      [headers, ...rows].map((e) => e.join(",")).join("\n");

    const link = document.createElement("a");
    link.href = encodeURI(csvContent);
    link.download = "products.csv";
    link.click();
  };

  // ✅ Search filter (product name + vendor name)
  const filteredProducts = products.filter((p) => {
    const term = searchTerm.toLowerCase();
    return (
      p.name?.toLowerCase().includes(term) ||
      p.vendor?.name?.toLowerCase().includes(term)
    );
  });

  return (
    <div style={{ backgroundColor: "#fffbe6", minHeight: "100vh" }}>
      {/* Header */}
      <div
        className="d-flex justify-content-between align-items-center px-4 py-2"
        style={{ backgroundColor: "#f1c40f" }}
      >
        <h6 className="m-0 fw-bold">All Products</h6>
        <Link
          href="/Admin/dashboards"
          className="text-dark fw-bold text-decoration-none"
        >
          ← Back
        </Link>
      </div>

      {/* Content */}
      <div className="container mt-4">
        <h4 className="fw-bold">Vendor Products</h4>

        {/* Search + Export */}
        <div className="d-flex justify-content-between my-3">
          <input
            type="text"
            className="form-control w-50"
            placeholder="Search by product or vendor name"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <button className="btn btn-dark" onClick={handleExportCSV}>
            Export CSV
          </button>
        </div>

        {/* Table */}
        {loading ? (
          <p>Loading products...</p>
        ) : (
          <table className="table table-bordered">
            <thead style={{ backgroundColor: "#f1c40f" }}>
              <tr>
                <th>Image</th>
                <th>Name</th>
                <th>Vendor</th>
                <th>Category</th>
                <th>Price</th>
                <th>Created</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {Array.isArray(filteredProducts) &&
                filteredProducts.map((p) => (
                  <tr key={p._id}>
                    <td>
                      <img
                        src={p.imageUrl}
                        alt={p.name}
                        width="60"
                        height="60"
                      />
                    </td>
                    <td>{p.name}</td>
                    <td>{p.vendor?.name || "N/A"}</td>
                    <td>{p.category}</td>
                    <td>₹{Number(p.price).toFixed(2)}</td>
                    <td>{new Date(p.createdAt).toLocaleDateString()}</td>
                    <td>
                      <button
                        className="btn btn-sm btn-danger"
                        onClick={() => handleDelete(p._id)}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              {filteredProducts.length === 0 && (
                <tr>
                  <td colSpan="7" className="text-center">
                    No products found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
