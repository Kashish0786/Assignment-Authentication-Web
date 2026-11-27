
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

function Login() {
  const [loginType, setLoginType] = useState("password");
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    email: "",
    password: "",
    otp: ""
  });

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

const handleSubmit = async (e) => {
  e.preventDefault();

  try {
    const response = await fetch(
      "http://localhost:5000/api/auth/login",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify(
          loginType === "password"
            ? {
                emailOrPhone: formData.email,
                password: formData.password,
              }
            : {
                emailOrPhone: formData.email,
                otp: formData.otp,
              }
        ),
      }
    );

    const data = await response.json();

    if (!response.ok) {
      alert(data.message || "Login failed");
      return;
    }

    // alert("Login successful!");
    navigate("/dashboard");

  } catch (error) {
    console.error(error);
    alert("Server error");
  }
};


const handleSendCode = async () => {
  if (!formData.email) {
    alert("Please enter your registered email");
    return;
  }

  try {
    const response = await fetch(
      "http://localhost:5000/api/auth/send-otp",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          emailOrPhone: formData.email,
        }),
      }
    );

    const data = await response.json();

    if (!response.ok) {
      alert(data.message || "Failed to send OTP");
      return;
    }

    alert("OTP sent to your registered email!");

    navigate("/verify-otp", {
      state: {
        email: formData.email,
        mode: "login",
      },
    });

  } catch (error) {
    console.error("Send OTP error:", error);
    alert("Server connection failed");
  }
};


// };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 p-4">
      <div className="w-full max-w-md bg-white p-8 rounded-xl shadow-lg">

        <h1 className="text-3xl font-bold text-center text-gray-800">
          Welcome Back
        </h1>

        <p className="text-center text-gray-500 mt-2 mb-6">
          Login to your RSVR account
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">

          <div>
            <label className="block text-sm font-medium mb-1">
              Email or Phone Number
            </label>

            <input
              type="text"
              name="email"
              placeholder="Enter email or phone"
              value={formData.email}
              onChange={handleChange}
              required
              className="w-full border border-gray-300 rounded-lg p-3 outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div className="flex gap-3">
            <button
              type="button"
              className={`flex-1 py-2 rounded-lg font-medium ${
                loginType === "password"
                  ? "bg-blue-600 text-white"
                  : "bg-gray-100 text-gray-700"
              }`}
              onClick={() => setLoginType("password")}
            >
              Password
            </button>

            <button
              type="button"
              className={`flex-1 py-2 rounded-lg font-medium ${
                loginType === "otp"
                  ? "bg-blue-600 text-white"
                  : "bg-gray-100 text-gray-700"
              }`}
              onClick={() => setLoginType("otp")}
            >
              6-Digit Code
            </button>
          </div>

          {loginType === "password" ? (
            <div>
              <label className="block text-sm font-medium mb-1">
                Password
              </label>

              <input
                type="password"
                name="password"
                placeholder="Enter password"
                value={formData.password}
                onChange={handleChange}
                required
                className="w-full border border-gray-300 rounded-lg p-3 outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          ) : (
            <div>
              <label className="block text-sm font-medium mb-1">
                Verification Code
              </label>

              <input
                type="text"
                name="otp"
                placeholder="Enter 6-digit code"
                maxLength="6"
                value={formData.otp}
                onChange={handleChange}
                required
                className="w-full border border-gray-300 rounded-lg p-3 outline-none focus:ring-2 focus:ring-blue-500"
              />

              <button
                type="button"
                 onClick={handleSendCode}
                className="mt-2 text-blue-600 font-medium hover:underline"
              >
                Send Code
              </button>
            </div>
          )}

          <button
            type="submit"
            className="w-full bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 transition"
          >
            Login
          </button>

          <button
            type="button"
            className="w-full border border-gray-300 py-3 rounded-lg hover:bg-gray-50 transition"
          >
            ◉ Sign in with Biometrics
          </button>

        </form>

        <p className="text-center text-sm text-gray-600 mt-6">
          Don't have an account?
          <Link to="/signup" className="text-blue-600 font-semibold ml-1 hover:underline">
            Sign Up
          </Link>
        </p>

      </div>
    </div>
  );
}

export default Login;
