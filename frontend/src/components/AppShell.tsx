import { type ReactNode } from "react";
import { Link, NavLink, Outlet } from "react-router-dom";
import { useAppSelector, useAppDispatch } from "../hooks";
import { clearSession } from "../features/auth/authSlice";

export default function AppShell({ children }: { children?: ReactNode }) {
  const { isAuthenticated, role, username } = useAppSelector((s) => s.auth);
  const dispatch = useAppDispatch();

  return (
    <div className="d-flex flex-column" style={{ minHeight: "100vh" }}>
      {/* Top Navbar */}
      <nav className="navbar navbar-expand-lg navbar-dark bg-primary">
        <div className="container-fluid">
          <Link to="/" className="navbar-brand">
            LMS
          </Link>
          <div className="ms-auto d-flex align-items-center text-white">
            {isAuthenticated && (
              <span className="me-3">
                {username} ({role})
              </span>
            )}
            {isAuthenticated && (
              <button
                className="btn btn-outline-light btn-sm"
                onClick={() => dispatch(clearSession())}
              >
                Logout
              </button>
            )}
          </div>
        </div>
      </nav>

      {/* Body with sidebar */}
      <div className="container-fluid flex-grow-1">
        <div className="row">
          <aside className="col-12 col-md-3 col-lg-2 border-end py-3">
            <ul className="nav flex-column">
              <li className="nav-item">
                <NavLink to="/dashboard" className="nav-link">
                  Dashboard
                </NavLink>
              </li>

              {role === "EMPLOYEE" && (
                <>
                  <li className="nav-item">
                    <NavLink to="/leaves/request" className="nav-link">
                      Request Leave
                    </NavLink>
                  </li>
                  <li className="nav-item">
                    <NavLink to="/leaves/mine" className="nav-link">
                      My Leaves
                    </NavLink>
                  </li>
                </>
              )}

              {role === "ADMIN" && (
                <li className="nav-item">
                  <NavLink to="/leaves/all" className="nav-link">
                    All Leaves
                  </NavLink>
                </li>
              )}
            </ul>
          </aside>

          <main className="col-12 col-md-9 col-lg-10 py-4">
            {/* Render nested route content here */}
            {children || <Outlet />}
          </main>
        </div>
      </div>
    </div>
  );
}
