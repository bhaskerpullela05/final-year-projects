import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { FiMapPin, FiLogOut, FiUser, FiBell } from 'react-icons/fi';
import { useState } from 'react';
import styles from './Navbar.module.css';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const handleLogout = () => { logout(); navigate('/'); };

  return (
    <nav className={styles.navbar}>
      <div className={styles.container}>
        <Link to="/" className={styles.logo}>
          <FiMapPin size={24} />
          <span>Venue<span className={styles.accent}>Vault</span></span>
        </Link>
        <div className={styles.links}>
          <Link to="/venues" className={styles.navLink}>Browse Venues</Link>
          {user ? (
            <>
              {user.role === 'customer' && <Link to="/dashboard" className={styles.navLink}>My Bookings</Link>}
              {user.role === 'owner' && <Link to="/owner" className={styles.navLink}>My Venues</Link>}
              {user.role === 'admin' && <Link to="/admin" className={styles.navLink}>Admin</Link>}
              <div className={styles.userMenu} onClick={() => setMenuOpen(!menuOpen)}>
                <div className={styles.avatar}>{user.name[0].toUpperCase()}</div>
                {menuOpen && (
                  <div className={styles.dropdown}>
                    <p className={styles.userName}>{user.name}</p>
                    <p style={{fontSize:'12px', padding:'0 10px 8px', color:'var(--primary)'}}>{user.role}</p>
                    <button onClick={handleLogout}><FiLogOut size={14} /> Logout</button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <>
              <Link to="/login" className="btn btn-outline btn-sm">Login</Link>
              <Link to="/register" className="btn btn-primary btn-sm">Sign Up</Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
