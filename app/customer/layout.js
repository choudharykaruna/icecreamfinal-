"use client";

import { usePathname } from "next/navigation";
import CustomerNavbar from "./CustomerNavbar";
import "bootstrap/dist/css/bootstrap.min.css";

export default function CustomerLayout({ children }) {
    const pathname = usePathname();

    // Pages where sidebar should NOT show
    const hiddenRoutes = ["/login", "/signup"];

    if (hiddenRoutes.includes(pathname)) {
        return <>{children}</>;
    }

    return (
        <div className="d-flex">
            {/* Sidebar */}
            <CustomerNavbar />

            {/* Page Content */}
            <div className="flex-grow-1">
                {children}
            </div>
        </div>
    );
}
