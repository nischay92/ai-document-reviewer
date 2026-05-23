import { FileText, Home, LogOut, Settings, UploadCloud } from "lucide-react";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";

export function AppShell() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const pageTitle = location.pathname.startsWith("/upload")
    ? "Upload"
    : location.pathname.startsWith("/documents")
      ? "Documents"
      : location.pathname.startsWith("/settings")
        ? "Settings"
        : "Workspace";

  async function handleLogout() {
    await logout();
    navigate("/login");
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand-mark">AI Review</div>
        <nav className="sidebar-nav">
          <NavLink to="/dashboard" end><Home size={18} />Dashboard</NavLink>
          <NavLink to="/upload" end><UploadCloud size={18} />Upload</NavLink>
          <NavLink to="/documents"><FileText size={18} />Documents</NavLink>
          <NavLink to="/settings" end><Settings size={18} />Settings</NavLink>
        </nav>
        <button className="ghost-button sidebar-logout" onClick={handleLogout}>
          <LogOut size={18} /> Sign out
        </button>
      </aside>
      <main className="main-panel">
        <header className="topbar">
          <div>
            <p className="eyebrow">AI Document Reviewer</p>
            <h1>{pageTitle}</h1>
          </div>
          <span className="user-pill">{user?.email}</span>
        </header>
        <Outlet />
      </main>
    </div>
  );
}
