
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <nav className="navbar">
      <Link to="/events" className="navbar-brand">
        EventEase
      </Link>

      <div className="navbar-links">
        {user?.role === "student" && (
          <Link to="/my-registrations">My Registrations</Link>
        )}

        {user?.role === "organizer" && (
          <Link to="/organizer">Dashboard</Link>
        )}

        <span className="navbar-user">
          {user?.name}
        </span>

        <button onClick={handleLogout}>Logout</button>
      </div>
    </nav>
  );
}

export default Navbar;

