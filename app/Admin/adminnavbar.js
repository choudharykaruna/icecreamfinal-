"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { FaBars, FaTimes } from "react-icons/fa";
import "./adminnavbar.css";

const AdminNavbar = () => {
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const sidebarRef = useRef(null);

    const toggleSidebar = () => {
        setIsSidebarOpen(!isSidebarOpen);
    };

    const closeSidebar = () => {
        setIsSidebarOpen(false);
    };

    // Close on outside click
    useEffect(() => {
        const handleClickOutside = (e) => {
            if (
                sidebarRef.current &&
                !sidebarRef.current.contains(e.target) &&
                !e.target.closest(".hamburger")
            ) {
                closeSidebar();
            }
        };

        if (isSidebarOpen) {
            document.addEventListener("mousedown", handleClickOutside);
        }

        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, [isSidebarOpen]);

    return (
        <>
            {/* Top Navbar */}
            <nav className="admin-topbar d-flex justify-content-between align-items-center px-3 py-2 shadow">
                <FaBars className="hamburger" onClick={toggleSidebar} />
                <h5 className="mb-0 fw-bold">Admin Panel</h5>
            </nav>

            {/* Sidebar */}
            <div
                ref={sidebarRef}
                className={`admin-sidebar ${isSidebarOpen ? "open" : ""}`}
            >
                <div className="sidebar-header d-flex justify-content-between align-items-center px-3 py-2">
                    <span className="fw-bold">Menu</span>
                    <FaTimes className="close-btn" onClick={closeSidebar} />
                </div>
                <ul className="list-unstyled px-3">
                    <li><Link href="/Admin/dashboards">Dashboard</Link></li>
                    <li><Link href="/Admin/user">Users</Link></li>
                    <li><Link href="/Admin/vendor">Vendors</Link></li>
                    <li><Link href="/Admin/deliveryagent">Delivery Agents</Link></li>
                    <li><Link href="/Admin/order">Orders</Link></li>
                    <li><Link href="/Admin/product">Products</Link></li>
                    <li><Link href="/Admin/dealsandadds">Deals/Ads</Link></li>
                    <li><Link href="/Admin/profile">Profile</Link></li>
                    <li style={{ cursor: "pointer" }} onClick={() => {
                        sessionStorage.removeItem("admin_token");
                        location.href = "/Admin/login";
                    }}><p>Logout</p></li>
                </ul>
            </div>

            {/* Overlay */}
            {isSidebarOpen && <div className="overlay" onClick={closeSidebar}></div>}
        </>
    );
};

export default AdminNavbar;
