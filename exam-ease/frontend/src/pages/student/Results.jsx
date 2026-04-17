import { useEffect, useState } from 'react';
import API from '../../services/api';
import { FiCheckCircle, FiXCircle, FiAward } from 'react-icons/fi';
import { Link } from 'react-router-dom';

export default function Results() {
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    API.get('/exams/my-results')
      .then(res => { setResults(res.data); setLoading(false); })
      .catch(err => { setError(err.response?.data?.message || 'Failed to load results'); setLoading(false); });
  }, []);

  if (loading) return <div className="flex-center" style={{ height: '60vh' }}>Loading results...</div>;

  if (error) return (
    <div className="flex-center" style={{ height: '60vh', flexDirection: 'column', gap: '12px' }}>
      <p style={{ fontSize: '48px' }}>⚠️</p>
      <p style={{ color: 'var(--danger)', fontWeight: '600' }}>{error}</p>
      <Link to="/student" className="btn btn-outline">Back to Dashboard</Link>
    </div>
  );

  return (
    <div style={{ maxWidth: '900px', margin: '0 auto', padding: '32px 24px' }}>
      <h1 style={{ fontSize: '30px', fontWeight: '900', marginBottom: '24px', display: 'flex', alignItems: 'center', gap: '10px' }}>
        <FiAward /> My Results
      </h1>

      {results.length === 0 ? (
        <div className="text-center" style={{ padding: '80px 0' }}>
          <p style={{ fontSize: '60px' }}>📊</p>
          <p className="text-muted" style={{ marginTop: '12px' }}>No completed exams yet</p>
          <Link to="/student" className="btn btn-primary" style={{ marginTop: '20px', display: 'inline-flex' }}>Go to Dashboard</Link>
        </div>
      ) : (
        results.map(r => {
          const passed = Number(r.percentage) >= (r.pass_marks / r.total_marks) * 100;
          const endTime = r.end_time ? new Date(r.end_time).toLocaleString('en-IN') : 'N/A';
          const pct = Number(r.percentage) || 0;

          return (
            <div key={r.id} className="card" style={{ marginBottom: '16px', borderLeft: `4px solid ${passed ? 'var(--success)' : 'var(--danger)'}` }}>
              <div className="flex-between mb-4">
                <div>
                  <h3 style={{ fontWeight: '800', fontSize: '18px', marginBottom: '4px' }}>{r.title}</h3>
                  <p className="text-muted" style={{ fontSize: '13px' }}>Submitted: {endTime}</p>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <p style={{ fontSize: '32px', fontWeight: '900', color: passed ? 'var(--success)' : 'var(--danger)' }}>
                    {pct.toFixed(1)}%
                  </p>
                  <p className="text-muted" style={{ fontSize: '13px' }}>{r.score}/{r.total_marks} marks</p>
                </div>
              </div>

              {/* Progress Bar */}
              <div style={{ background: 'var(--bg2)', borderRadius: '8px', height: '8px', overflow: 'hidden', marginBottom: '12px' }}>
                <div style={{ height: '100%', width: `${Math.min(pct, 100)}%`, background: passed ? 'var(--success)' : 'var(--danger)', borderRadius: '8px', transition: 'width 1s ease' }} />
              </div>

              <div className="flex-between">
                <span style={{ display: 'flex', alignItems: 'center', gap: '6px', fontWeight: '700', color: passed ? 'var(--success)' : 'var(--danger)' }}>
                  {passed ? <><FiCheckCircle /> PASSED</> : <><FiXCircle /> FAILED</>}
                </span>
                <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                  <span className="text-muted" style={{ fontSize: '12px' }}>Pass mark: {r.pass_marks}/{r.total_marks}</span>
                  <span className={`badge badge-${r.status === 'submitted' ? 'success' : 'warning'}`}>{r.status}</span>
                </div>
              </div>
            </div>
          );
        })
      )}
    </div>
  );
}
