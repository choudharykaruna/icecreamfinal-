"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRazorpay } from "react-razorpay";
import { Modal, Button, Form } from "react-bootstrap";
import "./cart.css";

const KulfiCartPage = () => {
  const { error, isLoading, Razorpay } = useRazorpay(); // available if you need it
  const [cartItems, setCartItems] = useState([]);
  const [addresses, setAddresses] = useState([]);
  const [selectedAddress, setSelectedAddress] = useState(null);

  const [showAddressModal, setShowAddressModal] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState("online");
  const [newAddress, setNewAddress] = useState({
    fullName: "",
    phoneNumber: "",
    pincode: "",
    city: "",
    state: "",
    addressLine: "",
    isDefault: false,
  });

  const API_BASE = "http://localhost:5000/api";
  const router = useRouter();

  // read token on client
  const [token, setToken] = useState(null);
  useEffect(() => {
      if (
        !sessionStorage.getItem("token") ) {
        window.location.href = "/login"
      };
    (async () => {
      if (typeof window !== "undefined") {
        setToken(sessionStorage.getItem("token"));
      }

      if (JSON.parse(localStorage.getItem("kulfiwala_cart_3765376"))){
        await setCartItems(
          JSON.parse(localStorage.getItem("kulfiwala_cart_3765376"))
        );
      }
    })();
  }, []);

  console.log("sdsagdasuyfsaduyfsdav", cartItems);

  const handleCODCheckout = async () => {
    if (!token) {
      alert("Please login to checkout.");
      router.push("/login");
      return;
    }
    if (!selectedAddress) {
      alert("Please select a delivery address.");
      return;
    }

    try {
      const orderPayload = {
        orderItems: cartItems.map((item) => ({
          product: item.productId._id, // assuming product id is `_id`
          quantity: item.productId.quantity,
          price: item.productId.price, // must include price
          vendor: item.productId.vendor, // must include vendor if schema requires it
        })),
        totalPrice: total, // make sure this is a number
        addressId: selectedAddress._id,
        paymentMethod: "Cash On Delivery", // ✅ match your schema enum
      };

      const res = await fetch(`${API_BASE}/orders/cash-on-delivery`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(orderPayload),
      });

      const data = await res.json();
      if (res.status === 201) {
        alert("Order placed successfully with Cash on Delivery!");
        setCartItems([]);
        localStorage.removeItem("kulfiwala_cart_3765376");
        location.href = "/products";
      } else {
        alert(
          "Failed to place COD order: " + (data?.message || "Unknown error")
        );
      }
    } catch (err) {
      console.error("COD Checkout error:", err);
      alert("Something went wrong with COD checkout.");
    }
  };

  // Totals
  const subtotal = cartItems ?
    cartItems.reduce(
      (total, item) =>
        total + (item?.productId?.price || 0) * (item?.quantity || 0),
      0
    ) : 0;
  const total = subtotal;

  // Form change
  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setNewAddress((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  // Fetch Cart (API → localStorage fallback)
  const fetchCartItems = async () => {
    // try {
    //   // if (token) {
    //   //   const res = await fetch(`${API_BASE}/cart/get`, {
    //   //     headers: { Authorization: `Bearer ${token}` },
    //   //   });
    //   //   if (res.ok) {
    //   //     const data = await res.json();
    //   //     setCartItems(data.items || []);
    //   //     return;
    //   //   }
    //   // }
    // } catch (err) {
    //   console.error("API cart failed, falling back to localStorage", err);
    // }

    const storedCart = localStorage.getItem("kulfiwala_cart_3765376");
    console.log("=== FETCH CART DEBUG ===");
    console.log("Raw localStorage cart:", storedCart);

    if (storedCart) {
      try {
        const parsed = JSON.parse(storedCart);
        console.log("Parsed cart:", parsed);

        // Deduplicate by product _id
        const unique = [];
        const seen = new Set();
        for (const p of parsed) {
          if (!seen.has(p._id)) {
            seen.add(p._id);
            unique.push(p);
          }
        }
        console.log("Unique items:", unique);

        // Format for UI
        const formatted = unique.map((p) => {
          const item = {
            id: p._id,
            productId: p,
            quantity: p.quantity && p.quantity > 0 ? p.quantity : 1,
          };
          console.log("Formatted item:", item);
          return item;
        });

        console.log("Final formatted cart:", formatted);
        setCartItems(formatted);

        // overwrite storage with cleaned unique version
        localStorage.setItem("kulfiwala_cart_3765376", JSON.stringify(unique));
      } catch (e) {
        console.error("Failed to parse localStorage cart", e);
      }
    }
  };

  // Fetch Addresses
  const fetchAddresses = async () => {
    if (!token) return;
    try {
      const res = await fetch(`${API_BASE}/customer/address`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      const addressList = data || [];
      setAddresses(addressList);

      // auto-select default or first
      const defaultAddress = addressList.find((addr) => addr.isDefault);
      if (defaultAddress) setSelectedAddress(defaultAddress);
      else if (addressList.length > 0) setSelectedAddress(addressList[0]);
    } catch (err) {
      console.error("Failed to fetch addresses", err);
    }
  };

  // Add Address
  const handleAddAddress = async () => {
    try {
      const res = await fetch(`${API_BASE}/customer/address`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(newAddress),
      });

      const data = await res.json();
      if (res.status === 201) {
        alert("Address added successfully!");
        setShowAddressModal(false);
        setNewAddress({
          fullName: "",
          phoneNumber: "",
          pincode: "",
          city: "",
          state: "",
          addressLine: "",
          isDefault: false,
        });
        fetchAddresses();
      } else {
        alert("Failed to add address: " + (data?.message || "Unknown error"));
      }
    } catch (err) {
      console.error("Add address error:", err);
      alert("Something went wrong while adding address.");
    }
  };

  useEffect(() => {
    // when token is resolved, load data
    if (token !== null) {
      fetchCartItems();
      fetchAddresses();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  // Update quantity
  const updateQuantity = (id, newQuantity) => {
    if (newQuantity <= 0) {
      removeItem(id);
      return;
    }
    setCartItems((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, quantity: newQuantity } : item
      )
    );

    if (!token) {
      const storedCart = localStorage.getItem("kulfiwala_cart_3765376");
      if (storedCart) {
        const parsed = JSON.parse(storedCart).map((p) =>
          p._id === id ? { ...p, quantity: newQuantity } : p
        );
        localStorage.setItem("kulfiwala_cart_3765376", JSON.stringify(parsed));
      }
    } else {
      // (Optional) call API to update quantity server-side if available
    }
  };

  // Remove item
  // Remove item (fix duplicate issue)
  const removeItem = (id) => {
    console.log("=== REMOVE ITEM DEBUG ===");
    console.log("Removing item with ID:", id);
    console.log("ID type:", typeof id);

    // Update frontend state
    setCartItems((prev) => {
      console.log("Current cartItems before removal:", prev);
      const filtered = prev.filter((item) => {
        console.log(
          `Comparing item.id (${item.id}) !== id (${id}):`,
          item.id !== id
        );
        return item.id !== id;
      });
      console.log("CartItems after removal:", filtered);
      return filtered;
    });

    if (token) {
      const storedCart = localStorage.getItem("kulfiwala_cart_3765376");
      console.log("Current localStorage cart:", storedCart);

      if (storedCart) {
        try {
          const parsed = JSON.parse(storedCart);
          console.log("Parsed localStorage cart:", parsed);

          const filtered = parsed.filter((p) => {
            console.log(
              `Comparing p._id (${p._id}) !== id (${id}):`,
              p._id !== id
            );
            console.log("p._id type:", typeof p._id);
            console.log("id type:", typeof id);
            return p._id !== id;
          });

          console.log("Filtered cart:", filtered);
          localStorage.setItem(
            "kulfiwala_cart_3765376",
            JSON.stringify(filtered)
          );

          // Verify the update
          const updatedCart = localStorage.getItem("kulfiwala_cart_3765376");
          console.log("Updated localStorage cart:", updatedCart);
        } catch (error) {
          console.error("Error parsing/updating localStorage:", error);
        }
      }
    } else {
      // // API removal
      // fetch(`${API_BASE}/cart/remove/${id}`, {
      //   method: "DELETE",
      //   headers: { Authorization: `Bearer ${token}` },
      // }).catch((err) => console.error("Failed to remove from API cart", err));
    }
  };

  // Checkout
  const handleCheckout = async (price) => {
    if (!token) {
      alert("Please login to checkout.");
      router.push("/login");
      return;
    }
    if (!selectedAddress) {
      alert("Please select a delivery address.");
      return;
    }

    try {
      // 1) create order
      const res = await fetch(`${API_BASE}/payment/create-order`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ amount: price }),
      });

      const data = await res.json();
      if (res.status !== 200) {
        alert("Failed to create order");
        return;
      }

      // 2) open Razorpay
      const options = {
        key: "rzp_test_R6mSvpGTV9Sj6P",
        amount: data.amount,
        currency: data.currency,
        name: "Kulfiwala",
        description: "Order Payment",
        order_id: data.orderId,
        handler: async (response) => {
          try {
            // 3) verify payment
            const verifyRes = await fetch(
              `${API_BASE}/payment/verify-payment`,
              {
                method: "POST",
                headers: {
                  "Content-Type": "application/json",
                  Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({
                  razorpay_order_id: response.razorpay_order_id,
                  razorpay_payment_id: response.razorpay_payment_id,
                  razorpay_signature: response.razorpay_signature,
                  cartItems,
                  addressId: selectedAddress._id ? selectedAddress._id : null,
                }),
              }
            );

            const verifyData = await verifyRes.json();
            if (verifyRes.status === 200) {
              alert("Payment successful!");
              // Clear local cart
              setCartItems([]);
              localStorage.removeItem("kulfiwala_cart_3765376");
              router.push("/");
            } else {
              alert(
                "Payment verification failed: " +
                  (verifyData?.message || "Unknown error")
              );
            }
          } catch (err) {
            console.error("Verification error:", err);
            alert("Something went wrong while verifying payment.");
          }
        },
        prefill: {
          name: "Customer Name",
          email: "customer@example.com",
          contact: "9999999999",
        },
        theme: { color: "#F37254" },
      };

      const razorpayInstance = new window.Razorpay(options);
      razorpayInstance.open();
    } catch (err) {
      console.error("Checkout error:", err);
      alert("Something went wrong with checkout.");
    }
  };

  return (
    <div style={{ backgroundColor: "#f5f5f0", minHeight: "100vh" }}>
      <div className="container pt-4">
        <h1
          className="text-center mb-4"
          style={{ fontSize: "48px", fontWeight: "bold", color: "#333" }}
        >
          YOUR CART
        </h1>

        {/* Address Selection */}
        <div className="card mb-4 p-3" style={{ backgroundColor: "#e8e3d3" }}>
          <div className="d-flex align-items-center justify-content-between">
            <h5 className="mb-0">Select Delivery Address</h5>
            <button
              className="btn btn-sm btn-primary"
              onClick={() => setShowAddressModal(true)}
            >
              + Add New Address
            </button>
          </div>

          {addresses.length === 0 ? (
            <p className="mt-3 mb-0">No addresses found. Please add one.</p>
          ) : (
            <div className="mt-3">
              {addresses.map((addr) => (
                <div key={addr._id} className="form-check mb-2">
                  <input
                    type="radio"
                    className="form-check-input"
                    name="address"
                    id={addr._id}
                    checked={selectedAddress?._id === addr._id}
                    onChange={() => setSelectedAddress(addr)}
                  />
                  <label className="form-check-label" htmlFor={addr._id}>
                    <strong>{addr.fullName}</strong> ({addr.phoneNumber}) <br />
                    {addr.addressLine}, {addr.city}, {addr.state} -{" "}
                    {addr.pincode}
                    {addr.isDefault && (
                      <span className="badge bg-success ms-2">Default</span>
                    )}
                  </label>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Cart Items */}
        {/* Cart Items */}
        {cartItems.length === 0 ? (
          <div className="text-center mb-5">
            <h4 style={{ color: "#666", marginBottom: "15px" }}>
              Your cart is empty
            </h4>
            <p style={{ color: "#888", marginBottom: "20px" }}>
              Add some delicious kulfi to get started!
            </p>
            <Link href="/products">
              <button className="btn btn-warning px-4 py-2 text-white">
                Shop Now
              </button>
            </Link>
          </div>
        ) : (
          <div className="mb-5">
            <div className="card cart-card">
              <div className="card-body p-4">
                <h5 className="cart-title">Cart Items</h5>
                {cartItems.map((item) => (
                  <div key={item.id} className="cart-item">
                    {/* Image */}
                    <div className="cart-img">
                      <img
                        src={
                          item?.productId?.imageUrl?.startsWith?.("http")
                            ? item.productId.imageUrl
                            : `http://localhost:5000/api${
                                item?.productId?.imageUrl || ""
                              }`
                        }
                        alt={item?.productId?.name || "Product"}
                      />
                    </div>

                    {/* Info */}
                    <div className="cart-info">
                      <h6>{item?.productId?.name}</h6>
                      <p>
                        {item?.productId?.flavor || item?.productId?.category}
                      </p>
                    </div>

                    {/* Price */}
                    <div className="cart-price">
                      ₹{(item?.productId?.price || 0) * (item?.quantity || 0)}
                    </div>

                    {/* Quantity */}
                    <div className="cart-quantity">
                      <button
                        onClick={() =>
                          updateQuantity(item.id, item.quantity - 1)
                        }
                      >
                        -
                      </button>
                      <span>{item.quantity}</span>
                      <button
                        onClick={() =>
                          updateQuantity(item.id, item.quantity + 1)
                        }
                      >
                        +
                      </button>
                    </div>

                    {/* Remove */}
                    <div className="cart-remove">
                      <button onClick={() => removeItem(item.id)}>✕</button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Order Summary */}
        {cartItems.length > 0 && (
          <div className="row justify-content-center">
            <div className="col-md-8 col-lg-6">
              <div
                className="card mb-4"
                style={{
                  backgroundColor: "#e8e3d3",
                  border: "none",
                  borderRadius: "15px",
                }}
              >
                <div className="card-body p-4">
                  <h5
                    className="card-title mb-3"
                    style={{ fontWeight: "bold", color: "#333" }}
                  >
                    Order Summary
                  </h5>
                  <div className="d-flex justify-content-between mb-2">
                    <span>Subtotal:</span>
                    <span style={{ fontWeight: "bold" }}>₹{subtotal}.00</span>
                  </div>
                  <div className="d-flex justify-content-between mb-2">
                    <span>Shipping:</span>
                    <span style={{ fontWeight: "bold" }}>Free</span>
                  </div>
                  <hr />
                  <div className="d-flex justify-content-between">
                    <span style={{ fontWeight: "bold" }}>Total:</span>
                    <span style={{ fontWeight: "bold" }}>₹{total}.00</span>
                  </div>
                  <div className="mt-3">
                    <h6>Select Payment Method</h6>
                    <div className="form-check">
                      <input
                        type="radio"
                        className="form-check-input"
                        name="paymentMethod"
                        id="online"
                        value="online"
                        checked={paymentMethod === "online"}
                        onChange={(e) => setPaymentMethod(e.target.value)}
                      />
                      <label className="form-check-label" htmlFor="online">
                        Online Payment (Razorpay)
                      </label>
                    </div>
                    <div className="form-check">
                      <input
                        type="radio"
                        className="form-check-input"
                        name="paymentMethod"
                        id="cod"
                        value="cod"
                        checked={paymentMethod === "cod"}
                        onChange={(e) => setPaymentMethod(e.target.value)}
                      />
                      <label className="form-check-label" htmlFor="cod">
                        Cash on Delivery
                      </label>
                    </div>
                  </div>

                  <div className="text-center mt-4">
                    <button
                      className="btn btn-success px-4 py-2"
                      onClick={() =>
                        paymentMethod === "online"
                          ? handleCheckout(total)
                          : handleCODCheckout()
                      }
                      disabled={!selectedAddress}
                      title={!selectedAddress ? "Please select an address" : ""}
                    >
                      Place Order
                    </button>
                  </div>

                  {!selectedAddress && (
                    <p className="text-danger text-center mt-2">
                      Select or add a delivery address to continue.
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Add Address Modal */}
      <Modal show={showAddressModal} onHide={() => setShowAddressModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Add New Address</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form>
            <Form.Group className="mb-3">
              <Form.Label>Full Name</Form.Label>
              <Form.Control
                type="text"
                name="fullName"
                value={newAddress.fullName}
                onChange={handleInputChange}
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Phone Number</Form.Label>
              <Form.Control
                type="text"
                name="phoneNumber"
                value={newAddress.phoneNumber}
                onChange={handleInputChange}
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Pincode</Form.Label>
              <Form.Control
                type="text"
                name="pincode"
                value={newAddress.pincode}
                onChange={handleInputChange}
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>City</Form.Label>
              <Form.Control
                type="text"
                name="city"
                value={newAddress.city}
                onChange={handleInputChange}
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>State</Form.Label>
              <Form.Control
                type="text"
                name="state"
                value={newAddress.state}
                onChange={handleInputChange}
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Address Line</Form.Label>
              <Form.Control
                as="textarea"
                rows={2}
                name="addressLine"
                value={newAddress.addressLine}
                onChange={handleInputChange}
              />
            </Form.Group>
            <Form.Check
              type="checkbox"
              label="Set as default"
              name="isDefault"
              checked={newAddress.isDefault}
              onChange={handleInputChange}
            />
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button
            variant="secondary"
            onClick={() => setShowAddressModal(false)}
          >
            Cancel
          </Button>
          <Button variant="primary" onClick={handleAddAddress}>
            Save Address
          </Button>
        </Modal.Footer>
      </Modal>

      <link
        href="https://cdnjs.cloudflare.com/ajax/libs/bootstrap/5.3.0/css/bootstrap.min.css"
        rel="stylesheet"
      />
    </div>
  );
};

export default KulfiCartPage;
