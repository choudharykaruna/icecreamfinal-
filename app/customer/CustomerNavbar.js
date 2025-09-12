"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { FaIceCream, FaBars, FaTimes } from "react-icons/fa";
import { usePathname } from "next/navigation";
import "bootstrap/dist/css/bootstrap.min.css";
import "./CustomerNavbar.css";

const CustomerNavbar = () => {
    const pathname = usePathname();
    const [isOpen, setIsOpen] = useState(false);

    // Close sidebar when clicking outside
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (
                isOpen &&
                !event.target.closest(".customer-sidebar") &&
                !event.target.closest(".hamburger-btn")
            ) {
                setIsOpen(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, [isOpen]);

    return (
      <>
        {/* Hamburger Icon */}
        <button
          className="btn btn-primary hamburger-btn"
          onClick={() => setIsOpen(!isOpen)}
        >
          {isOpen ? <FaTimes /> : <FaBars />}
        </button>

        {/* Sidebar */}
        <aside className={`customer-sidebar ${isOpen ? "open" : ""}`}>
          <div className="sidebar-logo d-flex align-items-center mb-4">
            <FaIceCream className="logo-icon me-2" />
            <span className="fw-bold fs-5">KulfiWala</span>
          </div>

          <ul className="list-unstyled sidebar-links">
            <li className={pathname === "/" ? "active" : ""}>
              <Link href="/">Home</Link>
            </li>
            <li className={pathname === "/dashboard" ? "active" : ""}>
              <Link href="/customer/dashboard">Dashboard</Link>
            </li>
            <li className={pathname === "/orders" ? "active" : ""}>
              <Link href="/customer/myorder">Your Orders</Link>
            </li>
            <li className={pathname === "/account" ? "active" : ""}>
              <Link href="/customer/manageaccount">Manage Account</Link>
            </li>
            <li className={pathname === "/favourite" ? "active" : ""}>
              <Link href="/products">Favourite</Link>
            </li>
            <li className={pathname === "/about" ? "active" : ""}>
              <Link href="/about">About Us</Link>
            </li>
          </ul>

          <div className="sidebar-footer mt-auto">
            <Link href="/support" className="d-block mb-2">
              Help & Support
            </Link>
            <span
              className="logout"
              onClick={() => {
                localStorage.removeItem("token"); // or cookies/session
                window.location.href = "/login"; // redirect
              }}
            >
              Logout
            </span>
          </div>
        </aside>
      </>
    );
};

export default CustomerNavbar;
