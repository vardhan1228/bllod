import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { loginDonor } from "../services/api";
import "./Login.css";

const INITIAL = { phone: "", password: "" };

export default function Login() {
  const [form, setForm] = useState(INITIAL);
  const [status, setStatus] = useState("idle");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const set = (field) => (e) =>
    setForm((prev) => ({ ...prev, [field]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus("loading");
    setError("");

    try {
      const res = await loginDonor(form);
      const token = res.data?.token;
      const donorId = res.data?.donor?.id;
      if (token) localStorage.setItem("token", token);
      if (donorId) localStorage.setItem("donorId", String(donorId));
      setStatus("success");
      navigate("/dashboard", { replace: true });
    } catch (err) {
      setError(err.message);
      setStatus("error");
    }
  };

  return (
    <main className="page">
      <div className="login-card card">
        <p className="section-title">Donor Login</p>
        <h1 className="login-title">Welcome back</h1>
        <p className="login-sub text-muted">
          Sign in to manage your availability and receive live requests.
        </p>

        <form className="login-form" onSubmit={handleSubmit} noValidate>
          <div className="field">
            <label htmlFor="phone">Phone</label>
            <input
              id="phone"
              type="tel"
              value={form.phone}
              onChange={set("phone")}
              placeholder="+91 98765 43210"
              required
            />
          </div>
          <div className="field">
            <label htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              value={form.password}
              onChange={set("password")}
              placeholder="Your password"
              required
            />
          </div>

          {error && (
            <div className="form-error" role="alert">
              ⚠ {error}
            </div>
          )}

          <button
            type="submit"
            className="btn btn-primary"
            disabled={status === "loading"}
          >
            {status === "loading" ? "Signing in..." : "Sign in"}
          </button>

          <Link to="/register" className="btn btn-ghost">
            Register as Donor
          </Link>
        </form>
      </div>
    </main>
  );
}
