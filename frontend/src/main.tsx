import React from "react";
import ReactDOM from "react-dom/client";
import "bootstrap/dist/css/bootstrap.min.css";
import { Provider } from "react-redux";
import { store } from "./app/store";
import { createBrowserRouter, RouterProvider } from "react-router-dom";

import AppShell from "./components/AppShell";
import ProtectedRoute from "./routes/ProtectedRoute";
import RoleGuard from "./routes/RoleGuard";

import LoginPage from "./pages/LoginPage";
import DashboardPage from "./pages/DashboardPage";
import RequestLeavePage from "./pages/employee/RequestLeavePage";
import MyLeavesPage from "./pages/employee/MyLeavesPage";
import AllLeavesPage from "./pages/admin/AllLeavesPage";

const router = createBrowserRouter([
  { path: "/login", element: <LoginPage /> },

  {
    path: "/",
    element: (
      <ProtectedRoute>
        <AppShell></AppShell>
      </ProtectedRoute>
    ),
    children: [
      { path: "/dashboard", element: <DashboardPage /> },

      // Employee-only
      {
        path: "/leaves/request",
        element: (
          <RoleGuard roles={["EMPLOYEE"]}>
            <RequestLeavePage />
          </RoleGuard>
        ),
      },
      {
        path: "/leaves/mine",
        element: (
          <RoleGuard roles={["EMPLOYEE"]}>
            <MyLeavesPage />
          </RoleGuard>
        ),
      },

      // Admin-only
      {
        path: "/leaves/all",
        element: (
          <RoleGuard roles={["ADMIN"]}>
            <AllLeavesPage />
          </RoleGuard>
        ),
      },

      // default redirect
      { path: "/", element: <DashboardPage /> },
    ],
  },
]);

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <Provider store={store}>
      <RouterProvider router={router} />
    </Provider>
  </React.StrictMode>
);
