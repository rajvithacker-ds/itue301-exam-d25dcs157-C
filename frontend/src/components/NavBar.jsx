import { Link, NavLink, useNavigate } from "react-router-dom";
import { CalendarPlus, ClipboardList, Stethoscope, LayoutDashboard, LogOut } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { initials } from "../utils/helpers";

function NavBar() {
  const { user, role, token, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <header className="navbar">
      <div className="nav-inner">
        <Link to={token ? "/my-appointments" : "/"} className="brand">
          <span className="brand-mark">+</span> MediSlot
        </Link>

        {token && (
          <nav className="nav-links">
            {role === "patient" && (
              <>
                <NavLink to="/book"><CalendarPlus size={17} /> Book</NavLink>
                <NavLink to="/my-appointments"><ClipboardList size={17} /> My Appointments</NavLink>
              </>
            )}
            {role === "doctor" && <NavLink to="/doctor"><Stethoscope size={17} /> Doctor Panel</NavLink>}
            {role === "admin" && <NavLink to="/admin"><LayoutDashboard size={17} /> Clinic Overview</NavLink>}
          </nav>
        )}

        {token ? (
          <div className="nav-user">
            <span className="avatar sm">{initials(user?.name)}</span>
            <div className="nav-user-text">
              <strong>{user?.name}</strong>
              <small>{role}</small>
            </div>
            <button className="icon-btn" onClick={handleLogout} title="Log out">
              <LogOut size={18} />
            </button>
          </div>
        ) : (
          <span className="nav-help">Helpline: 1800-200-4455</span>
        )}
      </div>
    </header>
  );
}

export default NavBar;
