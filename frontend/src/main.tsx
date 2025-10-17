import React from "react";
import ReactDOM from "react-dom/client";
import { Provider } from "react-redux";
import { store } from "./app/store";
import { createBrowserRouter, RouterProvider } from "react-router-dom";
import NavBar from "./components/NavBar";
import LoginPage from "./pages/LoginPage";
import DashboardPage from "./pages/DashboardPage";
import ProtectedRoute from "./routes/ProtectedRoute";

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <>
      <NavBar />
      {children}
    </>
  );
}

const router = createBrowserRouter([
  {
    path: "/",
    element: (
      <Shell>
        <div style={{ padding: 24 }}>Home</div>
      </Shell>
    ),
  },
  {
    path: "/login",
    element: (
      <Shell>
        <LoginPage />
      </Shell>
    ),
  },
  {
    path: "/dashboard",
    element: (
      <Shell>
        <ProtectedRoute>
          <DashboardPage />
        </ProtectedRoute>
      </Shell>
    ),
  },
]);

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <Provider store={store}>
      <RouterProvider router={router} />
    </Provider>
  </React.StrictMode>
);
