"use client";

import { usePathname } from "next/navigation";
import AdminNavbar from "./adminnavbar";
import "bootstrap/dist/css/bootstrap.min.css";

export default function AdminLayout({ children }) {
    const pathname = usePathname();

    // List of paths where layout should be hidden
    const hiddenRoutes = ["/Admin/user", "/Admin/vendor", "/Admin/order", "/Admin/product", "/Admin/login", "/Admin/register"]; // replace "/Admin/another" with your second route

    if (hiddenRoutes.includes(pathname)) {
        return <>{children}</>; // Render children without layout
    }

    return (
        <div>
            <AdminNavbar />
            <div>
                {children}
            </div>
        </div>
    );
}
