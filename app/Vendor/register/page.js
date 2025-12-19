'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import './register.css';

export default function VendorRegister() {
    const router = useRouter();
    const [form, setForm] = useState({
        name: '', email: '', shopName: '', address: '', password: '', confirmPassword: ''
    });

    const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value });

 const handleSubmit = async (e) => {
        e.preventDefault();

        const { name, email, shopName, address, password, confirmPassword } = form;
     // Basic validation
        console.log(password, confirmPassword, 'kkk');
        if (!email || !password || password !== confirmPassword) {
            alert('Invalid input or passwords do not match');
            return;
        }

        try {

            const response = await fetch(`${process.env.NEXT_PUBLIC_API_BASE}/auth/signup`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({ name, email, shopName, address, password, role :'vendor' }),
            });

            const data = await response.json();

            if (response.ok) {
                // Store email temporarily for OTP verification
                localStorage.setItem('vendorEmail', email);

                alert("OTP sent to your email");
                router.push('/Vendor/verify-otp');
            } else {
                alert(data.error || "Registration failed");
            }
        } catch (error) {
            console.error("Registration error:", error);
            alert("Server error during registration");
        }
    };

    return (
        <form onSubmit={handleSubmit} className="vendor-form">
            <h2>Vendor Registration</h2>
            <input name="name" placeholder="Owner Name" onChange={handleChange} required />
            <input name="email" type="email" placeholder="Business Email" onChange={handleChange} required />
            <input name="shopName" placeholder="Shop Name" onChange={handleChange} required />
            <input name="address" placeholder="Shop Address" onChange={handleChange} required />
            <input name="password" type="password" placeholder="Password" onChange={handleChange} required />
            <input name="confirmPassword" type="password" placeholder="Confirm Password" onChange={handleChange} required />
            <button type="submit">Register as Vendor</button>
            <div className="links">
                <Link href="/Vendor/login">← Login as Vendor</Link>
                <Link href="/login">← Login as Customer</Link>
            </div>
        </form>
    );
}
