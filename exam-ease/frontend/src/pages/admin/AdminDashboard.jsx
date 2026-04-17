import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import API from '../../services/api';
import { FiMonitor, FiUsers, FiClipboard, FiTrendingUp, FiList, FiAlertCircle, FiRefreshCw } from 'react-icons/fi';

export default function AdminDashboard() {
  const [data, setData] = useState(null);
  const [pendingDrafts, setPendingDrafts] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchData = () => {
    setLoading(true);
    setError(null);

    const statsPromise = API.get('/exams/admin/stats')
      .then(res => {
        // Validate the shape of the response before setting state
        if (res.data && res.data.stats) {
          setData(res.data);
        } else {
          setError('Unexpected response from server. Please try again.');
        }
      })
      .catch(err => {
        const msg = err.response?.data?.message || err.message || 'Failed to load dashboard data.';
        setError(msg);
      });

    const examsPromise = API.get('/exams')
      .then(res => {
        const exams = Array.isArray(res.data) ? res.data : [];
        setPendingDrafts(exams.filter(e => e.status === 'draft').length);
      })
      .catch(() => {
        // Non-critical: just leave pendingDrafts at 0
        setPendingDrafts(0);
      });

    Promise.all([statsPromise, examsPromise]).finally(() => setLoading(false));
  };

  useEffect(() => { fetchData(); }, []);

  if (loading) {
    return (
      <div className="flex-center" style={{ height: '60vh', flexDirection: 'column', gap: '16px' }}>
        <div style={{ width: '40px', height: '40px', border: '3px solid var(--border)', borderTop: '3px solid var(--primary)', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
        <span className="text-muted">Loading dashboard...</span>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="flex-center" style={{ height: '60vh', flexDirection: 'column', gap: '16px' }}>
        <FiAlertCircle size={48} color="var(--warning)" />
        <p style={{ fontWeight: '700', fontSize: '18px' }}>Failed to Load Dashboard</p>
        <p className="text-muted" style={{ maxWidth: '400px', textAlign: 'center' }}>
          {error || 'Could not connect to the server. Make sure the backend is running on port 5002.'}
        </p>
        <button className="btn btn-primary" onClick={fetchData} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <FiRefreshCw /> Retry
        </button>
      </div>
    );
  }

  const { stats, recentAttempts = [] } = data;

  const statsCards = [
    { icon: <FiMonitor />, label: 'Total Exams', value: stats?.exams ?? 0, color: 'var(--primary)' },
    { icon: <FiUsers />, label: 'Total Users', value: stats?.users ?? 0, color: '#8b5cf6' },
    { icon: <FiClipboard />, label: 'Completed Attempts', value: stats?.attempts ?? 0, color: '#f59e0b' },
    { icon: <FiTrendingUp />, label: 'Avg Score', value: `${Number(stats?.avgScore ?? 0).toFixed(1)}%`, color: '#10b981' },
  ];

  return (
    <div style={{ maxWidth: '1280px', margin: '0 auto', padding: '32px 24px' }}>
      <h1 style={{ fontSize: '30px', fontWeight: '900', marginBottom: '8px' }}>Admin Dashboard</h1>
      <p className="text-muted" style={{ marginBottom: '28px' }}>Manage and monitor all exams and users</p>

      {/* Pending Drafts Alert */}
      {pendingDrafts > 0 && (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 20px', background: 'rgba(245,158,11,0.1)', border: '1.5px solid var(--warning)', borderRadius: '10px', marginBottom: '24px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', color: 'var(--warning)' }}>
            <FiAlertCircle size={20} />
            <span style={{ fontWeight: '600' }}>{pendingDrafts} exam{pendingDrafts > 1 ? 's' : ''} pending your review and approval</span>
          </div>
          <Link to="/admin/exams" className="btn btn-sm" style={{ background: 'var(--warning)', color: '#000', fontWeight: '700' }}>Review Now →</Link>
        </div>
      )}

      <div className="grid-4" style={{ marginBottom: '32px' }}>
        {statsCards.map((s, i) => (
          <div key={i} className="card" style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: `${s.color}20`, color: s.color, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '22px' }}>{s.icon}</div>
            <div><p className="text-muted" style={{ fontSize: '13px' }}>{s.label}</p><p style={{ fontSize: '26px', fontWeight: '900' }}>{s.value}</p></div>
          </div>
        ))}
      </div>

      {/* Manage Exams Card */}
      <div className="card" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px', borderLeft: '4px solid var(--primary)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'rgba(14,165,233,0.1)', color: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '22px' }}><FiList /></div>
          <div>
            <p style={{ fontWeight: '700', fontSize: '16px' }}>Manage All Exams</p>
            <p className="text-muted" style={{ fontSize: '13px' }}>Approve, schedule, publish or complete exams</p>
          </div>
        </div>
        <Link to="/admin/exams" className="btn btn-primary">Open Exam Manager →</Link>
      </div>

      <div className="card">
        <h2 style={{ fontWeight: '800', marginBottom: '20px' }}>Recent Exam Attempts</h2>
        {recentAttempts.length === 0 ? (
          <p className="text-muted" style={{ textAlign: 'center', padding: '24px' }}>No exam attempts yet.</p>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border)' }}>
                {['Student', 'Exam', 'Score', 'Status'].map(h => <th key={h} style={{ textAlign: 'left', padding: '10px', fontSize: '13px', color: 'var(--text-muted)' }}>{h}</th>)}
              </tr>
            </thead>
            <tbody>
              {recentAttempts.map(a => (
                <tr key={a.id} style={{ borderBottom: '1px solid var(--border)' }}>
                  <td style={{ padding: '12px' }}>{a.student_name}</td>
                  <td style={{ padding: '12px', color: 'var(--text-muted)', fontSize: '13px' }}>{a.title}</td>
                  <td style={{ padding: '12px', fontWeight: '700', color: 'var(--primary)' }}>{a.score} ({a.percentage != null ? Number(a.percentage).toFixed(1) : '0.0'}%)</td>
                  <td style={{ padding: '12px' }}><span className={`badge badge-${a.status === 'submitted' ? 'success' : 'warning'}`}>{a.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
