'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { FaBars, FaTimes } from 'react-icons/fa';
import './vendorNavbar.css';

const VendorNavbar = () => {
    const [isLoggedIn, setIsLoggedIn] = useState(false);
    const [menuOpen, setMenuOpen] = useState(false);
    const pathname = usePathname();

    useEffect(() => {
        const token = localStorage.getItem('vendorToken');
        setIsLoggedIn(!!token);
    }, []);

    const handleLogout = () => {
        localStorage.removeItem('vendorToken');
        setIsLoggedIn(false);
        window.location.href = '/Vendor/login';
    };

    const toggleMenu = () => setMenuOpen(!menuOpen);

    // ❌ Hide navbar on profile or orders page
    if (pathname === '/Vendor/profile' || pathname === '/Vendor/orders') {
        return null;
    }

    return (
        <nav className="vendor-navbar">
            <div className="logo">
                <span><Link href="/Vendor">Vendor Panel</Link></span>
            </div>

            <div className="menu-icon" onClick={toggleMenu}>
                {menuOpen ? <FaTimes /> : <FaBars />}
            </div>

            <ul className={`nav-links ${menuOpen ? 'active' : ''}`}>
                <li><Link href="/Vendor/profile">Profile</Link></li>
                <li><Link href="#myproduct">My Products</Link></li>
                <li><Link href="#addproduct">Add Product</Link></li>
                <li><Link href="/Vendor/orders">Orders</Link></li>
            </ul>

            <div className={`nav-right ${menuOpen ? 'active' : ''}`}>
                {isLoggedIn ? (
                    <button onClick={handleLogout} className="logout-btn">Logout</button>
                ) : (
                    <div className="auth-links">
                        <Link href="/Vendor/login">Login</Link>
                        <span className="separator">|</span>
                        <Link href="/Vendor/register">Register</Link>
                    </div>
                )}
            </div>
        </nav>
    );
};

export default VendorNavbar;
