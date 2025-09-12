"use client";

import { usePathname } from "next/navigation";
import Navbar from "./Navbar";
import Footer from "./Footer";

export default function GlobalLayoutWrapper({ children }) {
    const pathname = usePathname();

    // Exact routes where Navbar/Footer should be hidden
    const hiddenExactRoutes = ["/customer/dashboard", "/customer/myorder", "/customer/manageaccount", "/Agent/agentdashboard", "/Agent/agentlogin", "/Agent/agentsignin"];

    // Prefix routes where Navbar/Footer should be hidden
    const hiddenPrefixRoutes = ["/Admin", "/Vendor"];

    // Check if current path matches either
    const hideLayout =
        hiddenExactRoutes.includes(pathname) ||
        hiddenPrefixRoutes.some((prefix) => pathname.startsWith(prefix));

    return (
        <>
            {!hideLayout && <Navbar />}
            <main>{children}</main>
            {!hideLayout && <Footer />}
        </>
    );
}
