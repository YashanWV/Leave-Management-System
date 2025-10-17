import { Link } from "react-router-dom";
import NavBar from "./components/NavBar";

function App() {
  return (
    <>
      <NavBar />
      <main style={{ padding: 24 }}>
        <h1>Leave Management System</h1>
        <p>Welcome. Use the navigation to login and view dashboard.</p>
        <ul>
          <li>
            <Link to="/login">Login</Link>
          </li>
          <li>
            <Link to="/dashboard">Dashboard</Link>
          </li>
        </ul>
      </main>
    </>
  );
}

export default App;
