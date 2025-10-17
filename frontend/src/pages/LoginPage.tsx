import { type FormEvent, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAppDispatch, useAppSelector } from "../hooks";
import { loginUser } from "../features/auth/authSlice";

export default function LoginPage() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { loading, error } = useAppSelector((s) => s.auth);

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!username.trim() || !password.trim()) return;

    dispatch(loginUser({ username, password }))
      .unwrap()
      .then(() => navigate("/dashboard"))
      .catch(() => {
        /* error already in Redux; UI shows it */
      });
  };

  return (
    <section style={{ maxWidth: 360, margin: "64px auto" }}>
      <h2>Sign In</h2>
      <form onSubmit={submit}>
        <div style={{ marginBottom: 12 }}>
          <label>Username</label>
          <input
            style={{ width: "100%" }}
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="username"
          />
        </div>
        <div style={{ marginBottom: 12 }}>
          <label>Password</label>
          <input
            style={{ width: "100%" }}
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="*******"
          />
        </div>
        <button type="submit" disabled={loading}>
          {loading ? "Logging in…" : "Login"}
        </button>
        {error && <p style={{ color: "crimson", marginTop: 8 }}>{error}</p>}
      </form>
    </section>
  );
}
