import { Link, useNavigate } from "react-router-dom";
import { useAppDispatch, useAppSelector } from "../hooks";
import { clearSession } from "../features/auth/authSlice";

export default function NavBar() {
  const { isAuthenticated } = useAppSelector((s) => s.auth);
  const dispatch = useAppDispatch();
  const navigate = useNavigate();

  const logout = () => {
    dispatch(clearSession());
    navigate("/login");
  };

  return (
    <nav
      style={{
        padding: 16,
        borderBottom: "1px solid #eaeaea",
        display: "flex",
        gap: 16,
      }}
    >
      <Link to="/">Home</Link>
      {!isAuthenticated && <Link to="/login">Login</Link>}
      {isAuthenticated && (
        <>
          <Link to="/dashboard">Dashboard</Link>
          <button onClick={logout}>Logout</button>
        </>
      )}
    </nav>
  );
}
