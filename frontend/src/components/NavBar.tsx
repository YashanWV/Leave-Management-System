import { Link } from "react-router-dom";

export default function NavBar() {
  return (
    <nav style={{ padding: 16, borderBottom: "1px solid #eaeaea" }}>
      <Link to="/" style={{ marginRight: 16 }}>
        Home
      </Link>
      <Link to="/login" style={{ marginRight: 16 }}>
        Login
      </Link>
      <Link to="/dashboard">Dashboard</Link>
    </nav>
  );
}
