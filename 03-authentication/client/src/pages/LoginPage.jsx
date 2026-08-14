import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState("");

  async function handleSubmit(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setError("");

    try {
      await login(form.get("email"), form.get("password"));
      navigate("/profile");
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Login failed");
    }
  }

  return (
    <section>
      <h1>Login</h1>
      <form onSubmit={handleSubmit}>
        <label>Email <input name="email" required type="email" /></label>
        {/* No minimum length here: older accounts may have shorter passwords. */}
        <label>Password <input name="password" required type="password" /></label>
        <button type="submit">Login</button>
      </form>
      {error && <p className="error">{error}</p>}
      <p>Need an account? <Link to="/register">Register</Link></p>
    </section>
  );
}
