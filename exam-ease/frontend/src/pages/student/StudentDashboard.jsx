import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import API from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { FiClock, FiPlay, FiCheckCircle } from 'react-icons/fi';

export default function StudentDashboard() {
  const { user } = useAuth();
  const [exams, setExams] = useState([]);
  const [attemptedIds, setAttemptedIds] = useState(new Set());
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      API.get('/exams'),
      API.get('/exams/my-results'),
    ]).then(([examsRes, resultsRes]) => {
      setExams(examsRes.data);
      // Build a set of exam IDs the student already submitted
      const ids = new Set(resultsRes.data.map(r => r.exam_id));
      setAttemptedIds(ids);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  const now = new Date();
  const upcoming = exams.filter(e => e.status === 'scheduled' && new Date(e.start_time) > now);
  const available = exams.filter(e => e.status === 'active' || (e.status === 'scheduled' && new Date(e.start_time) <= now && new Date(e.end_time) >= now));
  const past = exams.filter(e => e.status === 'completed');

  if (loading) return <div className="flex-center" style={{height:'60vh'}}>Loading exams...</div>;

  return (
    <div style={{maxWidth:'1100px', margin:'0 auto', padding:'32px 24px'}}>
      <h1 style={{fontSize:'30px', fontWeight:'900', marginBottom:'8px'}}>Welcome, {user.name}!</h1>
      <p className="text-muted" style={{marginBottom:'32px'}}>Here are your exams</p>
      <div className="grid-3" style={{marginBottom:'32px'}}>
        {[['📋', 'Available', available.length, 'primary'], ['⏰', 'Upcoming', upcoming.length, 'warning'], ['✅', 'Completed', past.length, 'success']].map(([icon, label, count, color]) => (
          <div key={label} className="card" style={{display:'flex', alignItems:'center', gap:'16px'}}>
            <span style={{fontSize:'32px'}}>{icon}</span>
            <div><p className="text-muted" style={{fontSize:'13px'}}>{label} Exams</p><p style={{fontSize:'28px', fontWeight:'900', color:`var(--${color})`}}>{count}</p></div>
          </div>
        ))}
      </div>

      {available.length > 0 && (
        <div style={{marginBottom:'32px'}}>
          <h2 style={{fontWeight:'800', marginBottom:'16px'}}>🟢 Available Now</h2>
          <div style={{display:'flex', flexDirection:'column', gap:'12px'}}>
            {available.map(exam => {
              const attempted = attemptedIds.has(exam.id);
              return (
                <div key={exam.id} className="card" style={{display:'flex', alignItems:'center', justifyContent:'space-between', borderLeft:`3px solid ${attempted ? 'var(--text-muted)' : 'var(--success)'}`}}>
                  <div>
                    <h3 style={{fontWeight:'700', marginBottom:'4px'}}>{exam.title}</h3>
                    <p className="text-muted" style={{fontSize:'13px'}}>by {exam.created_by_name} · <FiClock size={12} /> {exam.duration_minutes} min · {exam.total_marks} marks</p>
                  </div>
                  {attempted ? (
                    <div style={{display:'flex', alignItems:'center', gap:'8px', color:'var(--success)', fontWeight:'700', fontSize:'13px', padding:'8px 16px', background:'rgba(16,185,129,0.1)', borderRadius:'8px', border:'1px solid rgba(16,185,129,0.3)'}}>
                      <FiCheckCircle /> Already Attempted
                    </div>
                  ) : (
                    <Link to={`/exam/${exam.id}`} className="btn btn-primary"><FiPlay /> Start Exam</Link>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {upcoming.length > 0 && (
        <div style={{marginBottom:'32px'}}>
          <h2 style={{fontWeight:'800', marginBottom:'16px'}}>⏰ Upcoming Exams</h2>
          <div style={{display:'flex', flexDirection:'column', gap:'12px'}}>
            {upcoming.map(exam => (
              <div key={exam.id} className="card" style={{display:'flex', alignItems:'center', justifyContent:'space-between', borderLeft:'3px solid var(--warning)'}}>
                <div>
                  <h3 style={{fontWeight:'700', marginBottom:'4px'}}>{exam.title}</h3>
                  <p className="text-muted" style={{fontSize:'13px'}}>Starts {new Date(exam.start_time).toLocaleString('en-IN')} · {exam.duration_minutes} min</p>
                </div>
                <span className="badge badge-warning">Upcoming</span>
              </div>
            ))}
          </div>
        </div>
      )}

      <div>
        <div className="flex-between mb-4">
          <h2 style={{fontWeight:'800'}}>📊 Completed Exams</h2>
          <Link to="/results" className="btn btn-outline btn-sm">View All Results</Link>
        </div>
        {past.length === 0 ? <p className="text-muted">No completed exams yet</p> : (
          <div style={{display:'flex', flexDirection:'column', gap:'12px'}}>
            {past.slice(0,5).map(exam => (
              <div key={exam.id} className="card" style={{display:'flex', alignItems:'center', justifyContent:'space-between', borderLeft:'3px solid var(--border)'}}>
                <div>
                  <h3 style={{fontWeight:'700', marginBottom:'4px'}}>{exam.title}</h3>
                  <p className="text-muted" style={{fontSize:'13px'}}>{exam.duration_minutes} min · {exam.total_marks} marks</p>
                </div>
                <span className="badge badge-primary">Completed</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
