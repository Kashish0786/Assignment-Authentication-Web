

import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

function VerifyOTP() {
  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);

  const location = useLocation();
  const navigate = useNavigate();

  const userId = location.state?.userId;
  const email = location.state?.email;

const handleSubmit = async (e) => {
  e.preventDefault();

  if (!/^\d{6}$/.test(otp)) {
    alert("Please enter a valid 6-digit OTP");
    return;
  }

  try {
    setLoading(true);

    const response = await fetch(
      "http://localhost:5000/api/auth/login-otp",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          emailOrPhone: email,
          otp
        }),
        credentials: "include"
      }
    );

    const data = await response.json();

    if (!response.ok) {
      alert(data.message || "OTP verification failed");
      return;
    }

    alert("Login successful!");

    navigate("/dashboard", { replace: true });

  } catch (error) {
    console.error("OTP verification error:", error);
    alert("Server error. Please try again.");
  } finally {
    setLoading(false);
  }
};

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 p-4">
      <div className="w-full max-w-md bg-white rounded-xl shadow-lg p-8">

        <h1 className="text-3xl font-bold text-center text-gray-800">
          Verify OTP
        </h1>

        <p className="text-center text-gray-500 mt-3 mb-6">
          Enter the 6-digit verification code sent to:
        </p>

        <p className="text-center font-semibold text-blue-600 mb-6">
          {email}
        </p>

        <form onSubmit={handleSubmit} className="space-y-5">

          <input
            type="text"
            inputMode="numeric"
            maxLength={6}
            placeholder="Enter 6-digit OTP"
            value={otp}
            onChange={(e) =>
              setOtp(e.target.value.replace(/\D/g, ""))
            }
            className="w-full border border-gray-300 rounded-lg p-3 text-center tracking-widest text-xl outline-none focus:ring-2 focus:ring-blue-500"
            required
          />

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 disabled:opacity-50"
          >
            {loading ? "Verifying..." : "Verify OTP"}
          </button>

        </form>

      </div>
    </div>
  );
}

export default VerifyOTP;


