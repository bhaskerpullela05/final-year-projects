import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import { FiUser, FiMail, FiLock, FiBookOpen } from 'react-icons/fi';
import styles from './Auth.module.css';

export default function Register() {
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await register(form.name, form.email, form.password);
      toast.success('Account created successfully!');
      navigate('/');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    } finally { setLoading(false); }
  };

  return (
    <div className={styles.authPage}>
      <div className={styles.authCard}>
        <div className={styles.authHeader}>
          <FiBookOpen size={36} color="var(--primary)" />
          <h1>Create Account</h1>
          <p>Start your reading journey with BookBasket</p>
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
            <label>Email Address</label>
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
              <input className="input" type="password" placeholder="Min. 6 characters"
                style={{ paddingLeft: '42px' }}
                value={form.password} onChange={e => setForm({...form, password: e.target.value})} required minLength={6} />
            </div>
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
