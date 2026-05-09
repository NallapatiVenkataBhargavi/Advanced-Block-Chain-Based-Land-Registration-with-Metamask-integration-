import { Link, useNavigate } from "react-router-dom";

export default function Navbar() {
  const navigate = useNavigate();
  const role = localStorage.getItem("role");
  const username = localStorage.getItem("username");

  function logout() {
    localStorage.clear();
    navigate("/");
  }

  function toggleTheme() {
    document.body.classList.toggle("light");
    document.body.classList.toggle("dark");
  }

  return (
    <nav className="navbar glass">
      <div className="nav-left">Land Registry</div>
      {role && (
        <div className="nav-links">
          {role === "user" && (
            <>
              <Link to="/dashboard">Dashboard</Link>
              <Link to="/register">Register Land</Link>
              <Link to="/transfer">Transfer</Link>
              <Link to="/history">History</Link>
              <Link to="/stats">Stats</Link>
            </>
          )}
          {role === "admin" && (
            <>
              <Link to="/admin">Admin Panel</Link>
              <Link to="/history">History</Link>
              <Link to="/stats">Stats</Link>
            </>
          )}
          <span className="username">{username}</span>
          <button className="theme-btn" onClick={toggleTheme}>🌗</button>
          <button className="danger" onClick={logout}>Logout</button>
        </div>
      )}
    </nav>
  );
}
