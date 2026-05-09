// src/routes/ProtectedRoute.jsx
import { Navigate } from "react-router-dom";

export default function ProtectedRoute({ role, children }) {
  const userRole = localStorage.getItem("role"); // 'admin' or 'user'

  if (role && userRole !== role) {
    return <Navigate to="/" replace />; // redirect to login
  }

  return children;
}
