"use client"; // Required for hooks in app/ structure

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { FaShoppingBag, FaBars, FaTimes } from "react-icons/fa";
import "./Navbar.css";

const Navbar = () => {
    const pathname = usePathname();
    const [menuOpen, setMenuOpen] = useState(false);
    const [isHome, setIsHome] = useState(false);
    const [isLoggedIn, setIsLoggedIn] = useState(false);

    useEffect(() => {
        setIsHome(pathname === "/");

        // ✅ Check login status (example: token in localStorage)
        const token = sessionStorage.getItem("token");
        setIsLoggedIn(!!token);
    }, [pathname]);

    const toggleMenu = () => setMenuOpen(!menuOpen);

    return (
        <nav className="kulfi-navbar">
            <div className="logo">🍦 <span><Link href="/">KULFIWALA</Link></span></div>

            <div className="menu-icon" onClick={toggleMenu}>
                {menuOpen ? <FaTimes /> : <FaBars />}
            </div>

            <div className={`nav-links ${menuOpen ? "active" : ""}`}>
                <li><Link href="/about">About Us</Link></li>
                <li><Link href="/products">Flavors</Link></li>
                {isHome && <li><Link href="#conta">Contact</Link></li>}
                <li><Link href="/peoplealso">People also looking for</Link></li>

                {/* ✅ Show only when logged in */}
                {isLoggedIn && (
                    <>
                        <li><Link href="/customer/trackorder">Track Order</Link></li>
                        <li><Link href="/customer/dashboard">Dashboard</Link></li>
                    </>
                )}
            </div>

            <div className={`nav-right ${menuOpen ? "active" : ""}`}>
                {!isLoggedIn ? (
                    <div className="auth-links">
                        <Link href="/login" passHref>
                            <span>Login</span>
                        </Link>
                        <span className="separator">|</span>
                        <Link href="/signup" passHref>
                            <span>Signup</span>
                        </Link>
                    </div>
                ) : (
                    <div className="auth-links">
                        <span className="welcome-text">Hi, User</span>
                        <span className="separator">|</span>
                        <span
                            className="logout-btn"
                            onClick={() => {
                                localStorage.removeItem("authToken");
                                setIsLoggedIn(false);
                            }}
                        >
                            Logout
                        </span>
                    </div>
                )}

                <div className="cart-icon">
                    <Link href="/cart">
                        <FaShoppingBag />
                    </Link>
                </div>
            </div>
        </nav>
    );
};

export default Navbar;
