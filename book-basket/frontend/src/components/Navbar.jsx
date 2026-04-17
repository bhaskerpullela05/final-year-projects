import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { FiBook, FiShoppingCart, FiHeart, FiUser, FiLogOut, FiGrid } from 'react-icons/fi';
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
          <FiBook size={24} />
          <span>Book<span className={styles.accent}>Basket</span></span>
        </Link>
        <div className={styles.links}>
          <Link to="/books" className={styles.navLink}>Browse</Link>
          {user ? (
            <>
              <Link to="/wishlist" className={styles.iconBtn} title="Wishlist"><FiHeart size={20} /></Link>
              <Link to="/cart" className={styles.iconBtn} title="Cart"><FiShoppingCart size={20} /></Link>
              {user.role === 'admin' && <Link to="/admin" className={styles.iconBtn} title="Admin"><FiGrid size={20} /></Link>}
              <div className={styles.userMenu} onClick={() => setMenuOpen(!menuOpen)}>
                <div className={styles.avatar}>{user.name[0].toUpperCase()}</div>
                {menuOpen && (
                  <div className={styles.dropdown}>
                    <p className={styles.userName}>{user.name}</p>
                    <Link to="/orders" onClick={() => setMenuOpen(false)}>My Orders</Link>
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
