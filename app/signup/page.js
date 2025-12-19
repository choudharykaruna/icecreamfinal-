"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import "./signup.css"; // Import CSS
import Link from 'next/link';

export default function SignupPage() {
    const router = useRouter();

    const [email, setEmail] = useState("");
    const [mobile, setMobile] = useState("");
    const [name, setName] = useState("");
    const [otpSent, setOtpSent] = useState(false);
    const [otp, setOtp] = useState("");
    const [loading, setLoading] = useState(false);


const sendOtp = async () => {
        if (!email || !mobile) {
            return alert("Please enter email and mobile number.");
        }

        try {
            setLoading(true);
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_BASE}/auth/signup`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({ name : 'janithraj', email, mobile }),
            });

            const data = await res.json();
            if (res.ok) {
                alert("OTP sent to your email pls check.");
                setOtpSent(true);
            } else {
                alert(data.error || "Failed to send OTP");
            }
        } catch (err) {
            console.error("Send OTP error:", err);
            alert("Something went wrong.");
        } finally {
            setLoading(false);
        }
    };

  const verifyOtp = async () => {
        if (!otp) return alert("Enter the OTP");

        try {
            setLoading(true);
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_BASE}/auth/verify-otp`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({ mobile, otp }),
            });

            const data = await res.json();
            if (res.ok) {
                alert("Signup successful!");
                router.push("/");
            } else {
                alert(data.error || "Invalid OTP");
            }
        } catch (err) {
            console.error("Verify OTP error:", err);
            alert("Something went wrong.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="signup-bg">
            <div className="signup-card">
                <h3 className="signup-title">Sign Up</h3>
                <input
                    className="signup-input"
                    placeholder="Email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                />
                <input
                    className="signup-input"
                    placeholder="Mobile Number"
                    value={mobile}
                    onChange={(e) => setMobile(e.target.value)}
                />
                {otpSent ? (
                    <>
                        <input
                            className="signup-input"
                            placeholder="Enter OTP"
                            value={otp}
                            onChange={(e) => setOtp(e.target.value)}
                        />
                        <button className="signup-btn-green" onClick={verifyOtp}>
                            ✅ Verify OTP
                        </button>
                    </>
                ) : (
                    <button className="signup-btn-yellow" onClick={sendOtp}>
                        Send OTP
                    </button>
                )}
                <div className="links">
                    <Link href="/Vendor/register">← Register as Vendor</Link>
                    <Link href="/login">← Login as Customer</Link>
                </div>
            </div>
        </div>
    );
}
