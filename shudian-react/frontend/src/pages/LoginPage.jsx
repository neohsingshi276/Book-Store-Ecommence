import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { apiPost } from "../api.js";
import { useAuth } from "../context/AuthContext.jsx";

export default function LoginPage() {
  const [idNumber, setIdNumber] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const { setUser } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    const data = await apiPost("/login", { idNumber, password });
    setLoading(false);

    if (data.success) {
      setUser(data.user);
      if (data.user.identity === "Admin") navigate("/admin");
      else navigate("/user");
    } else {
      alert(data.message || "Login failed");
    }
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "#f8f9fa"
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: 400,
          padding: "2rem",
          background: "#fff",
          borderRadius: 8,
          boxShadow: "0 0.125rem 0.25rem rgba(0,0,0,.075)"
        }}
      >
        <h2 style={{ textAlign: "center", marginBottom: "1.5rem" }}>
          Bookstore Login
        </h2>
        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label>ID Number</label>
            <input
              className="form-control"
              value={idNumber}
              onChange={(e) => setIdNumber(e.target.value)}
              required
            />
          </div>
          <div className="mb-3">
            <label>Password</label>
            <input
              type="password"
              className="form-control"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          <button
            className="btn btn-primary w-100"
            type="submit"
            disabled={loading}
          >
            {loading ? "Logging in..." : "Login"}
          </button>
          <button
            type="button"
            className="btn btn-secondary w-100 mt-2"
            onClick={() => navigate("/register")}
          >
            Register
          </button>
        </form>
        <div style={{ marginTop: "1rem", textAlign: "center" }}>
          <small>
            Demo Admin: <b>admin / admin123</b>
          </small>
        </div>
      </div>
    </div>
  );
}
