import { useAuth } from '../context/AuthContext.jsx';

export default function Navbar() {
  const { user, logout } = useAuth();

  return (
    <header className="navbar">
      <a className="navbar-brand" href="/" aria-label="Renewal Tracker home">
        <span className="brand-mark brand-mark-small" aria-hidden="true">R</span>
        <span>Renewal Tracker</span>
      </a>
      <div className="navbar-account">
        <span className="navbar-greeting">Hi, {user?.name}</span>
        <button className="button button-quiet" type="button" onClick={logout}>Log out</button>
      </div>
    </header>
  );
}
