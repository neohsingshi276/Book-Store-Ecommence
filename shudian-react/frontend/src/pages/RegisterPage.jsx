import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { apiPost } from "../api.js";

export default function RegisterPage() {
  const [form, setForm] = useState({
    name: "",
    gender: "",
    age: "",
    identity: "User",
    idNumber: "",
    phone: "",
    email: "",
    password: "",
    confirmPassword: ""
  });

  const navigate = useNavigate();

  const update = (field) => (e) =>
    setForm((f) => ({ ...f, [field]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password !== form.confirmPassword) {
      alert("Passwords do not match!");
      return;
    }

    const { confirmPassword, ...payload } = form;
    const data = await apiPost("/register", payload);

    if (data.success) {
      alert("Registration successful! Please login.");
      navigate("/login");
    } else {
      alert(data.message || "Registration failed");
    }
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "#f8f9fa",
        padding: "2rem 0"
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: 600,
          padding: "2rem",
          background: "#fff",
          borderRadius: 8,
          boxShadow: "0 0.125rem 0.25rem rgba(0,0,0,.075)"
        }}
      >
        <h2 className="mb-4">Register</h2>
        <form onSubmit={handleSubmit} id="registerForm">
          <div className="row g-3">
            <div className="col-md-6">
              <label>Name</label>
              <input
                className="form-control"
                value={form.name}
                onChange={update("name")}
                required
              />
            </div>
            <div className="col-md-6">
              <label>Gender</label>
              <select
                className="form-select"
                value={form.gender}
                onChange={update("gender")}
                required
              >
                <option value="">Select gender</option>
                <option>Male</option>
                <option>Female</option>
                <option>Other</option>
              </select>
            </div>
            <div className="col-md-4">
              <label>Age</label>
              <input
                type="number"
                className="form-control"
                value={form.age}
                onChange={update("age")}
                required
              />
            </div>
            <div className="col-md-4">
              <label>Identity</label>
              <select
                className="form-select"
                value={form.identity}
                onChange={update("identity")}
                required
              >
                <option value="User">User</option>
              </select>
            </div>
            <div className="col-md-4">
              <label>ID Number</label>
              <input
                className="form-control"
                value={form.idNumber}
                onChange={update("idNumber")}
                required
              />
            </div>
            <div className="col-md-6">
              <label>Phone</label>
              <input
                className="form-control"
                value={form.phone}
                onChange={update("phone")}
                required
              />
            </div>
            <div className="col-md-6">
              <label>Email</label>
              <input
                type="email"
                className="form-control"
                value={form.email}
                onChange={update("email")}
                required
              />
            </div>
            <div className="col-md-6">
              <label>Password</label>
              <input
                type="password"
                className="form-control"
                value={form.password}
                onChange={update("password")}
                required
              />
            </div>
            <div className="col-md-6">
              <label>Confirm Password</label>
              <input
                type="password"
                className="form-control"
                value={form.confirmPassword}
                onChange={update("confirmPassword")}
                required
              />
            </div>
          </div>
          <button className="btn btn-primary mt-3" type="submit">
            Register Account
          </button>
          <button
            type="button"
            className="btn btn-secondary mt-3 ms-2"
            onClick={() => navigate("/login")}
          >
            Back to Login
          </button>
        </form>
      </div>
    </div>
  );
}
