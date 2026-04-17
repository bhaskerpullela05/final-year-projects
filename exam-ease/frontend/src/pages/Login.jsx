import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import { FiMail, FiLock, FiMonitor } from 'react-icons/fi';
import styles from './Auth.module.css';

export default function Login() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const user = await login(form.email, form.password);
      toast.success(`Welcome, ${user.name}!`);
      const routes = { student: '/student', examiner: '/examiner', admin: '/admin' };
      navigate(routes[user.role] || '/');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed');
    } finally { setLoading(false); }
  };

  return (
    <div className={styles.authPage}>
      <div className={styles.authCard}>
        <div className={styles.authHeader}>
          <FiMonitor size={36} color="var(--primary)" />
          <h1>Sign In</h1>
          <p>Access your ExamEase account</p>
        </div>
        <form onSubmit={handleSubmit} className={styles.form}>
          <div className={styles.field}>
            <label>Email</label>
            <div className={styles.inputGroup}>
              <span className={styles.inputIcon}><FiMail size={16} /></span>
              <input className="input" type="email" placeholder="you@example.com"
                style={{ paddingLeft: '42px' }}
                value={form.email} onChange={e => setForm({...form, email: e.target.value})} required />
            </div>
          </div>
          <div className={styles.field}>
            <label>Password</label>
            <div className={styles.inputGroup}>
              <span className={styles.inputIcon}><FiLock size={16} /></span>
              <input className="input" type="password" placeholder="••••••••"
                style={{ paddingLeft: '42px' }}
                value={form.password} onChange={e => setForm({...form, password: e.target.value})} required />
            </div>
          </div>
          <button className="btn btn-primary" style={{width:'100%', justifyContent:'center', padding:'13px'}} disabled={loading}>
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>
        <div className={styles.demoBox}>
          <strong>Demo Accounts (password: Admin@123)</strong>
          admin@examease.com · examiner@examease.com · student@examease.com
        </div>
        <p className={styles.switchLink}>No account? <Link to="/register">Register</Link></p>
      </div>
    </div>
  );
}
