import React from "react";

const Footer = () => {
    return (
        <footer style={{ backgroundColor: "#2b1b06", color: "#f4c017" }} className="text-center py-4">
            <div className="container">
                <p className="mb-1 fw-semibold">
                    © {new Date().getFullYear()} KulfiWala. All rights reserved.
                </p>
                <p className="mb-1 small">
                    <a href="#" className="text-decoration-none text-warning mx-2">Privacy Policy</a> |
                    <a href="#" className="text-decoration-none text-warning mx-2">Terms & Conditions</a> |
                    <a href="#" className="text-decoration-none text-warning mx-2">Refund Policy</a>
                </p>
                <p className="small mb-0">
                    Built with <span style={{ color: "red" }}>❤️</span> by Team KulfiWala
                </p>
            </div>
        </footer>
    );
};

export default Footer;
