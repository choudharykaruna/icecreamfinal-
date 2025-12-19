'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import './vendorlogin.css';

const VendorLogin = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [otpSent, setOtpSent] = useState(false);
    const [otp, setOtp] = useState('');
    const [actualOtp] = useState('123456'); // dummy OTP
    const router = useRouter();

 const handleLogin = async (e) => {
        e.preventDefault();

        try {
            const response = await fetch(`${process.env.NEXT_PUBLIC_API_BASE}/auth/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password }),
            });

            const data = await response.json();

            if (response.ok) {
                alert(`OTP sent to ${email}`);
                localStorage.setItem('vendorEmail', email); // store for OTP verification
                setOtpSent(true);
            } else {
                alert(data.message || 'Login failed');
            }
        } catch (err) {
            console.error('Login error:', err);
            alert('Server error during login');
        }
    };


const handleOtpVerify = async (e) => {
    e.preventDefault();

    try {
        const response = await fetch(`${process.env.NEXT_PUBLIC_API_BASE}/auth/verify-otp`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, otp }),
        });

        const data = await response.json();

        if (response.ok) {
            alert('OTP verified successfully!');

            // 🔁 Trigger token API here (optional: pass email or userId)
            const tokenRes = await fetch(`${process.env.NEXT_PUBLIC_API_BASE}/auth/verify-2fa`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, otp }), // or any required data
            });

            const tokenData = await tokenRes.json();
            console.log(tokenData, 'tokenData')
            if (tokenRes.ok) {
                // ✅ Save token in localStorage
                console.log(tokenData, 'tokenData');
                localStorage.setItem('vendorToken', tokenData.accessToken);
                // ✅ Redirect after token success
                router.push('/Vendor/dashboard');
            } else {
                alert(tokenData.message || 'Token generation failed');
            }
        } else {
            alert(data.message || 'Invalid OTP');
        }
    } catch (err) {
        console.error('OTP verification error:', err);
        alert('Server error during OTP verification');
    }
};

    return (
        <div className="login-container">
            <form className="login-box" onSubmit={otpSent ? handleOtpVerify : handleLogin}>
                <h2>Vendor Login</h2>

                {!otpSent ? (
                    <>
                        <input
                            type="email"
                            placeholder="Email"
                            value={email}
                            required
                            onChange={(e) => setEmail(e.target.value)}
                        />
                        <input
                            type="password"
                            placeholder="Password"
                            value={password}
                            required
                            onChange={(e) => setPassword(e.target.value)}
                        />
                        <button type="submit">Send OTP</button>
                    </>
                ) : (
                    <>
                        <input
                            type="text"
                            placeholder="Enter OTP"
                            value={otp}
                            onChange={(e) => setOtp(e.target.value)}
                            required
                        />
                        <button type="submit">Verify OTP</button>
                    </>
                )}

                {!otpSent && (
                    <div className="links">
                        <a href="/Vendor/register">← Register as Vendor</a>
                        <a href="/login">← Login as Customer</a>
                    </div>
                )}
            </form>
        </div>
    );
};

export default VendorLogin;
