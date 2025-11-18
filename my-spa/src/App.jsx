import React, { createContext, useContext, useState } from "react";
import {
  Routes,
  Route,
  Link,
  NavLink,
  Navigate,
  useNavigate,
  useLocation,
  Outlet,
} from "react-router-dom";

/* ---------- Auth Context ---------- */
const AuthContext = createContext();

function AuthProvider({ children }) {
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  const login = (cb) => {
    setIsAuthenticated(true);
    cb && cb();
  };

  const logout = (cb) => {
    setIsAuthenticated(false);
    cb && cb();
  };

  return (
    <AuthContext.Provider value={{ isAuthenticated, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

function useAuth() {
  return useContext(AuthContext);
}

/* ---------- Protected Route ---------- */
function RequireAuth({ children }) {
  const { isAuthenticated } = useAuth();
  const location = useLocation();

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }
  return children;
}

/* ---------- Navbar ---------- */
function Navbar() {
  const { isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout(() => navigate("/"));
  };

  const linkStyle = ({ isActive }) => ({
    textDecoration: "none",
    marginRight: "12px",
    color: isActive ? "#2563eb" : "#111827",
    fontWeight: isActive ? "600" : "400",
  });

  return (
    <nav
      style={{
        padding: "10px 16px",
        borderBottom: "1px solid #e5e7eb",
        marginBottom: "16px",
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
      }}
    >
      <Link
        to="/"
        style={{ textDecoration: "none", fontWeight: "700", fontSize: "20px" }}
      >
        React SPA
      </Link>
      <div>
        <NavLink to="/" style={linkStyle}>
          Home
        </NavLink>
        {!isAuthenticated && (
          <NavLink to="/login" style={linkStyle}>
            Login
          </NavLink>
        )}
        {isAuthenticated && (
          <>
            <NavLink to="/dashboard/profile" style={linkStyle}>
              Dashboard
            </NavLink>
            <button onClick={handleLogout}>Logout</button>
          </>
        )}
      </div>
    </nav>
  );
}

/* ---------- Pages ---------- */

function Home() {
  const { isAuthenticated } = useAuth();
  return (
    <div>
      <h1>Home</h1>
      <p>Welcome to this simple React Single Page Application.</p>
      {isAuthenticated ? (
        <p>
          Go to your <Link to="/dashboard/profile">Dashboard</Link>.
        </p>
      ) : (
        <p>
          Please <Link to="/login">Login</Link> to access the dashboard pages.
        </p>
      )}
    </div>
  );
}

function Login() {
  const [username, setUsername] = useState("");
  const { login, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const from = location.state?.from?.pathname || "/dashboard/profile";

  const handleSubmit = (e) => {
    e.preventDefault();
    if (username.trim() === "") {
      alert("Please enter a username");
      return;
    }
    login(() => navigate(from, { replace: true }));
  };

  if (isAuthenticated) {
    return <Navigate to="/dashboard/profile" replace />;
  }

  return (
    <div>
      <h1>Login</h1>
      <form onSubmit={handleSubmit} style={{ maxWidth: 300 }}>
        <div style={{ marginBottom: 8 }}>
          <label>
            Username:
            <input
              style={{ width: "100%", marginTop: 4 }}
              value={username}
              onChange={(e) => setUsername(e.target.value)}
            />
          </label>
        </div>
        <div style={{ marginBottom: 8 }}>
          <label>
            Password:
            <input type="password" style={{ width: "100%", marginTop: 4 }} />
          </label>
        </div>
        <button type="submit">Login</button>
      </form>
      <p style={{ marginTop: 8 }}>
        (For demo purposes, any username/password works.)
      </p>
    </div>
  );
}

/* ---------- Dashboard Layout + Nested Routes ---------- */

function DashboardLayout() {
  const sideLinkStyle = ({ isActive }) => ({
    display: "block",
    textDecoration: "none",
    marginBottom: 8,
    color: isActive ? "#2563eb" : "#111827",
    fontWeight: isActive ? "600" : "400",
  });

  return (
    <div style={{ display: "grid", gridTemplateColumns: "200px 1fr", gap: 16 }}>
      <aside style={{ borderRight: "1px solid #e5e7eb", paddingRight: 16 }}>
        <h2>Dashboard</h2>
        <nav>
          <NavLink to="profile" style={sideLinkStyle}>
            Profile
          </NavLink>
          <NavLink to="settings" style={sideLinkStyle}>
            Settings
          </NavLink>
          <NavLink to="notifications" style={sideLinkStyle}>
            Notifications
          </NavLink>
        </nav>
      </aside>
      <main>
        <Outlet />
      </main>
    </div>
  );
}

function Profile() {
  return (
    <div>
      <h3>Profile</h3>
      <p>This is your profile page inside the dashboard.</p>
    </div>
  );
}

function Settings() {
  return (
    <div>
      <h3>Settings</h3>
      <p>Update your preferences and account settings here.</p>
    </div>
  );
}

function Notifications() {
  return (
    <div>
      <h3>Notifications</h3>
      <p>Your latest notifications will show up here.</p>
    </div>
  );
}

/* ---------- Root App with Routes ---------- */

function App() {
  return (
    <AuthProvider>
      <Navbar />
      <div style={{ padding: "0 16px 24px" }}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />

          <Route
            path="/dashboard"
            element={
              <RequireAuth>
                <DashboardLayout />
              </RequireAuth>
            }
          >
            <Route index element={<Navigate to="profile" replace />} />
            <Route path="profile" element={<Profile />} />
            <Route path="settings" element={<Settings />} />
            <Route path="notifications" element={<Notifications />} />
          </Route>

          <Route path="*" element={<h2>404 - Page Not Found</h2>} />
        </Routes>
      </div>
    </AuthProvider>
  );
}

export default App;
