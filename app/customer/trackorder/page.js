"use client";

import { useState, useEffect } from "react";
import "./trackorder.css";
import {
  GoogleMap,
  Marker,
  useLoadScript,
  DirectionsRenderer,
} from "@react-google-maps/api";

const API_BASE = process.env.NEXT_PUBLIC_API_BASE;

// Google Maps setup
const libraries = ["places"];
const mapContainerStyle = {
  width: "100%",
  height: "300px",
};

export default function TrackOrder() {
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [directions, setDirections] = useState(null);

  // Load Google Maps script
  const { isLoaded } = useLoadScript({
    googleMapsApiKey: "AIzaSyD5ttWauF_mrFO1h3n8n0nk30G31HRP7pE",
    libraries,
  });

  // Fetch latest order
  useEffect(() => {
    const fetchOrder = async () => {
      try {
        setLoading(true);
        const res = await fetch(`${API_BASE}/orders/latest`, {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${sessionStorage.getItem("token")}`,
          },
        });

        if (!res.ok) throw new Error("Failed to fetch order");

        const data = await res.json();
        setOrder(data);
        console.log("Fetched order:", data);

        // 👉 Only compute directions after map script is ready
        if (isLoaded && data.vendor?.shopAddress && data.address) {
          const directionsService = new google.maps.DirectionsService();

          directionsService.route(
            {
              origin: data.vendor.shopAddress, // string OR { lat, lng }
              destination: data.address, // string OR { lat, lng }
              travelMode: google.maps.TravelMode.DRIVING,
            },
            (result, status) => {
              console.log("Directions result:", result, "status:", status);

              if (status === "OK") {
                // 👉 Spread result so React sees a NEW object
                setDirections({ ...result });
              } else {
                console.error("Directions request failed:", status);
              }
            }
          );
        }
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchOrder();
  }, [isLoaded]); // 🔄 re-run when maps script is ready

  if (loading) return <p className="loading">Loading order...</p>;
  if (error) return <p className="error">Error: {error}</p>;
  if (!order) return <p>No order found</p>;

  // Fallback map center
  const defaultCenter = { lat: 26.4499, lng: 74.6399 };
  return isLoaded ? (
    <div className="track-order-page">
      {/* Map Section */}
      <div className="map-container">
        {!isLoaded ? (
          <p>Loading map...</p>
        ) : (
          <GoogleMap
            mapContainerStyle={mapContainerStyle}
            zoom={14}
            center={order.vendor?.shopAddress || defaultCenter}
          >
            {/* Delivery Partner Marker */}
            <Marker
              position={order.vendor?.shopAddress || defaultCenter}
              label="🚴"
            />

            {/* ✅ Show route */}
            {directions && <DirectionsRenderer directions={directions} />}
          </GoogleMap>
        )}
      </div>

      {/* ETA */}
      <p className="eta">Estimated Arrival: {order.eta}</p>

      {/* Order Status */}
      <div className="card order-status">
        <h4>Order Status</h4>
        {(() => {
          const steps = [
            "Placed",
            "processing",
            "out for delivery",
            "delivered",
          ];
          const currentIndex = steps.indexOf(order.status);

          return (
            <div className="status-steps">
              {steps.map((step, i) => {
                const reached = i <= currentIndex;
                const passed = i < currentIndex;
                return (
                  <div
                    key={step}
                    className={`status-step ${reached ? "reached" : ""} ${
                      passed ? "passed" : ""
                    }`}
                  >
                    <span
                      className={`dot ${reached ? "dot--green" : "dot--empty"}`}
                    />
                    <p>{step}</p>
                  </div>
                );
              })}
            </div>
          );
        })()}
      </div>

      {/* Order Details & Delivery Partner */}
      <div className="details-section">
        <div className="card order-details">
          <h4>Order Details</h4>
          <div className="details-grid">
            <p>
              <strong>Order ID</strong>
              <br />
              {order.id}
            </p>
            <p>
              <strong>Items</strong>
              <br />
              {order.totalItems}
            </p>
            <p>
              <strong>Amount</strong>
              <br />₹{order.amount}
            </p>
            <p>
              <strong>Payment</strong>
              <br />
              {order.payment}
            </p>
          </div>
        </div>

        <div className="card delivery-partner">
          <h4>Delivery Partner</h4>
          <div className="partner-info">
            <div className="partner-avatar">MA</div>
            <div>
              <p>
                <strong>
                  {order.deliveryPartner?.name || "Not assigned yet"}
                </strong>
              </p>
              <p>
                Phone:{" "}
                <a href={`tel:${order.deliveryPartner?.phone || ""}`}>
                  {order.deliveryPartner?.phone || "N/A"}
                </a>
              </p>
              <p>Vehicle: {order.deliveryPartner?.vehicle || "N/A"}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Items */}
      <div className="card items-list">
        <h4>Items in this Order</h4>
        {order.items.map((item, index) => (
          <div key={index} className="item-card">
            <p>
              <strong>{item.name}</strong>
            </p>
            <p>{item.description}</p>
            <p>Total items: {item.qty}</p>
            <p>₹{item.price}</p>
          </div>
        ))}
      </div>
    </div>
  ) : null;
}
