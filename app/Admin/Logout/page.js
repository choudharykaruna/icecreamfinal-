"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";

export default function Navbar() {
  const router = useRouter();

  const handleLogout = () => {
    // Clear local storage/session
    localStorage.clear();
    // Or localStorage.removeItem("your_token");

    // Redirect to login page
    router.push("/login");
  };

  return (
    <ul>
      <li>
        <button onClick={handleLogout} className="btn-link">
          Logout
        </button>
      </li>
    </ul>
  );
}
