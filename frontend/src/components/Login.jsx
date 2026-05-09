import { useState } from "react";
import { useNavigate } from "react-router-dom";

export default function Login() {
  const [role, setRole] = useState("user");
  const [username, setUsername] = useState("");
  const navigate = useNavigate();

  function handleLogin() {
    if (!username.trim()) {
      alert("Please enter your username");
      return;
    }
    localStorage.setItem("role", role);
    localStorage.setItem("username", username);
    if (role === "user") navigate("/dashboard");
    else navigate("/admin");
  }

  return (
    <div className="glass center-box login-box">
      <h2>Login</h2>
      <input
        type="text"
        placeholder="Enter Username"
        value={username}
        onChange={(e) => setUsername(e.target.value)}
      />
      <select value={role} onChange={(e) => setRole(e.target.value)}>
        <option value="user">User</option>
        <option value="admin">Admin</option>
      </select>
      <button className="primary-btn" onClick={handleLogin}>Login</button>
    </div>
  );
}
