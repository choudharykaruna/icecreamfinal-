"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import "./login.css"; // 👈 Import the custom CSS

export default function LoginPage() {
    const router = useRouter();
    const [mobile, setMobile] = useState("");
    const [otpSent, setOtpSent] = useState(false);
    const [otp, setOtp] = useState("");

   const sendOtp = async () => {
        if (!mobile) return alert("Enter mobile number");
        try {
            const response = await fetch(`${process.env.NEXT_PUBLIC_API_BASE}/auth/login`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({ mobile, role: 'customer' }),
            });

            const data = await response.json();
            if (response.ok) {
                alert("OTP sent to your mobile number.");
                setOtpSent(true);
            } else {
                alert(data.error || "Failed to send OTP");
            }
        } catch (error) {
            console.error("OTP send error:", error);
            alert("Server error while sending OTP");
        }
    };

 const verifyOtp = async () => {
        if (!otp) return alert("Enter OTP");
        try {
            const response = await fetch(`${process.env.NEXT_PUBLIC_API_BASE}/auth/verify-otp`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({ mobile, otp }),
            });

            const data = await response.json();
            if (response.ok) {
                alert("Login successful!");

                // Optional: Store user/token in localStorage or cookies
                // localStorage.setItem("token", data.accessToken);
                // localStorage.setItem("user", JSON.stringify(data.user));
const tokenRes = await fetch(`${process.env.NEXT_PUBLIC_API_BASE}/auth/verify-2fa`, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ mobile, otp }), // or any required data
});

const tokenData = await tokenRes.json();
console.log(tokenData, "tokenData");
if (tokenRes.ok) {
  // ✅ Save token in sessionStorage
  console.log(tokenData, "tokenData");
  sessionStorage.setItem("token", tokenData.accessToken);
  // ✅ Redirect after token success
  router.push("/");
} else {
  alert(tokenData.message || "Token generation failed");
}

                router.push("/");
            } else {
                alert(data.error || "Invalid OTP");
            }
        } catch (error) {
            console.error("OTP verify error:", error);
            alert("Server error while verifying OTP");
        }
    };

    return (
        <div className="login-bg">
            <div className="login-card">
                <h3 className="login-title">Log In</h3>
                <input
                    className="login-input"
                    placeholder="Mobile Number"
                    value={mobile}
                    onChange={(e) => setMobile(e.target.value)}
                />
                {otpSent ? (
                    <>
                        <input
                            className="login-input"
                            placeholder="Enter OTP"
                            value={otp}
                            onChange={(e) => setOtp(e.target.value)}
                        />
                        <button className="login-btn-green" onClick={verifyOtp}>
                            ✅ Verify OTP
                        </button>
                    </>
                ) : (
                    <button className="login-btn-yellow" onClick={sendOtp}>
                        Send OTP
                    </button>
                )}
            </div>
        </div>
    );
}
