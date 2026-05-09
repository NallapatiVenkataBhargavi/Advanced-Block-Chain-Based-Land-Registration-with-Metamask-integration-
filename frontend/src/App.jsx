import { Routes, Route, Navigate, useLocation } from "react-router-dom";
import Login from "./components/Login";
import Dashboard from "./components/Dashboard";
import AdminPanel from "./components/AdminPanel";
import RegisterLand from "./components/RegisterLand";
import Transfer from "./components/Transfer";
import TransferHistory from "./components/TransferHistory";
import Stats from "./components/Stats";
import Navbar from "./components/Navbar";

function ProtectedRoute({ children, role }) {
  const userRole = localStorage.getItem("role");
  if (!userRole) return <Navigate to="/" replace />;
  if (role && role !== userRole) return <Navigate to="/" replace />;
  return children;
}

export default function App() {
  const location = useLocation();
  const role = localStorage.getItem("role");
  const showNavbar = role && location.pathname !== "/";

  return (
    <>
      {showNavbar && <Navbar />}

      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/dashboard" element={<ProtectedRoute role="user"><Dashboard /></ProtectedRoute>} />
        <Route path="/register" element={<ProtectedRoute role="user"><RegisterLand /></ProtectedRoute>} />
        <Route path="/transfer" element={<ProtectedRoute role="user"><Transfer /></ProtectedRoute>} />
        <Route path="/history" element={<ProtectedRoute><TransferHistory /></ProtectedRoute>} />
        <Route path="/stats" element={<ProtectedRoute><Stats /></ProtectedRoute>} />
        <Route path="/admin" element={<ProtectedRoute role="admin"><AdminPanel /></ProtectedRoute>} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}
