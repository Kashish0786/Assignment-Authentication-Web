import { useNavigate } from "react-router-dom";

function Dashboard() {
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await fetch("http://localhost:5000/api/auth/logout", {
        method: "POST",
        credentials: "include"
      });

      localStorage.removeItem("token");
      localStorage.removeItem("user");

      navigate("/login", { replace: true });

    } catch (error) {
      console.error("Logout error:", error);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center p-6">

      <div className="w-full max-w-2xl bg-white rounded-xl shadow-lg p-8">

        <h1 className="text-3xl font-bold text-gray-800 mb-3">
          Welcome to RSVR
        </h1>

        <p className="text-gray-500 mb-8">
          You are successfully logged in.
        </p>

        <div className="bg-blue-50 border border-blue-100 rounded-lg p-5 mb-6">

          <h3 className="text-xl font-semibold text-gray-800 mb-4">
            Account Security
          </h3>

          <p className="text-gray-600 mb-2">
            Status: <span className="text-green-600 font-medium">Active</span>
          </p>

          <p className="text-gray-600">
            Session: <span className="font-medium text-gray-800">Current Device</span>
          </p>

        </div>

        <button
          onClick={handleLogout}
          // onClick={() => console.log("Logout API pending")}
          className="w-full bg-red-500 text-white py-3 rounded-lg font-semibold hover:bg-red-600 transition"
        >
          Logout
        </button>

      </div>

    </div>
  );
}

export default Dashboard;
