'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import './verify.css';

export default function VerifyOtp() {
    const [otp, setOtp] = useState('');
    const router = useRouter();
    const email = typeof window !== 'undefined' ? localStorage.getItem('vendorEmail') : '';

 const handleSubmit = async (e) => {
     e.preventDefault();

        try {
            const response = await fetch(`${process.env.NEXT_PUBLIC_API_BASE}/auth/verify-otp`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ email, otp }),
            });

            const data = await response.json();

            if (response.ok) {
                alert('OTP verified successfully!');
                router.push("/Vendor/login");
            } else {
                alert(data.message || 'OTP verification failed.');
            }
        } catch (error) {
            console.error('Error verifying OTP:', error);
            alert('Something went wrong. Please try again.');

        }
    };

    return (
        <form onSubmit={handleSubmit} className="otp-form">
            <h2>Enter OTP sent to {email}</h2>
            <input
                type="text"
                placeholder="Enter OTP"
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                required
            />
            <button type="submit">Verify OTP</button>
        </form>
    );
}
