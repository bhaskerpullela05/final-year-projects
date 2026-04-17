import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import { FiUser, FiMail, FiLock, FiPhone, FiMapPin } from 'react-icons/fi';
import styles from './Auth.module.css';

export default function Register() {
  const [form, setForm] = useState({ name: '', email: '', password: '', phone: '', role: 'customer' });
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const user = await register(form.name, form.email, form.password, form.phone, form.role);
      toast.success('Account created!');
      navigate(user.role === 'owner' ? '/owner' : '/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    } finally { setLoading(false); }
  };

  return (
    <div className={styles.authPage}>
      <div className={styles.authCard}>
        <div className={styles.authHeader}>
          <FiMapPin size={36} color="var(--primary)" />
          <h1>Join VenueVault</h1>
          <p>Create your account today</p>
        </div>
        <form onSubmit={handleSubmit} className={styles.form}>
          <div className={styles.field}>
            <label>Full Name</label>
            <div className={styles.inputGroup}>
              <span className={styles.inputIcon}><FiUser size={16} /></span>
              <input className="input" type="text" placeholder="Your full name"
                style={{ paddingLeft: '42px' }}
                value={form.name} onChange={e => setForm({...form, name: e.target.value})} required />
            </div>
          </div>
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
            <label>Phone</label>
            <div className={styles.inputGroup}>
              <span className={styles.inputIcon}><FiPhone size={16} /></span>
              <input className="input" type="tel" placeholder="Mobile number"
                style={{ paddingLeft: '42px' }}
                value={form.phone} onChange={e => setForm({...form, phone: e.target.value})} />
            </div>
          </div>
          <div className={styles.field}>
            <label>Password</label>
            <div className={styles.inputGroup}>
              <span className={styles.inputIcon}><FiLock size={16} /></span>
              <input className="input" type="password" placeholder="Min. 6 characters"
                style={{ paddingLeft: '42px' }}
                value={form.password} onChange={e => setForm({...form, password: e.target.value})} required minLength={6} />
            </div>
          </div>
          <div className={styles.field}>
            <label>Register as</label>
            <select className="input" value={form.role} onChange={e => setForm({...form, role: e.target.value})}>
              <option value="customer">Customer (Book Venues)</option>
              <option value="owner">Venue Owner (List Venues)</option>
            </select>
          </div>
          <button className="btn btn-primary" style={{width:'100%', justifyContent:'center', padding:'13px'}} disabled={loading}>
            {loading ? 'Creating Account...' : 'Create Account'}
          </button>
        </form>
        <p className={styles.switchLink}>Already have an account? <Link to="/login">Sign In</Link></p>
      </div>
    </div>
  );
}
