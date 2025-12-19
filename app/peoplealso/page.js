// pages/also-looking.js
"use client";
import React, { useEffect, useState } from "react";

const API_BASE = process.env.NEXT_PUBLIC_API_BASE;

const AlsoLooking = () => {
    const [alsoLooking, setAlsoLooking] = useState([]);

    useEffect(() => {
        fetch(`${API_BASE}/products/people-also-looking-for`)
          .then((res) => res.json())
          .then((data) => {
            const items = Array.isArray(data) ? data : data.products || [];
            setAlsoLooking(items);
          })
          .catch((err) => console.error("Failed to fetch:", err));
    }, []);

    return (
      <div style={{ padding: "2rem", background: "#fffbe9" }}>
        <h2 className="section-title">🍦 People Are Also Looking For</h2>
        <div
          className="also-grid"
          style={{ display: "flex", gap: "1rem", flexWrap: "wrap" }}
        >
          {Array.isArray(alsoLooking) && alsoLooking.length > 0 ? (
            alsoLooking.map((item, idx) => (
              <a
                href={`/product/${item.productId}`}
                key={idx}
                className="also-card"
                style={{
                  display: "block",
                  width: "200px",
                  padding: "1rem",
                  borderRadius: "10px",
                  backgroundColor: "#fff",
                  textDecoration: "none",
                  color: "#333",
                  boxShadow: "0 2px 6px rgba(0,0,0,0.1)",
                  textAlign: "center",
                }}
              >
                <img
                  src={`${API_BASE}${item.imageUrl}`}
                  alt={item.name}
                  style={{
                    width: "100%",
                    height: "150px",
                    objectFit: "cover",
                    borderRadius: "8px",
                    marginBottom: "0.5rem",
                  }}
                />
                <h4 style={{ fontSize: "16px", margin: 0 }}>{item.name}</h4>
              </a>
            ))
          ) : (
            <p>Loading or no products found.</p>
          )}
        </div>
      </div>
    );
};

export default AlsoLooking;
