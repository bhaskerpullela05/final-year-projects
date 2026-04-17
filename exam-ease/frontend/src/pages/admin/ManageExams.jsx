import { useEffect, useState } from 'react';
import API from '../../services/api';
import toast from 'react-hot-toast';
import { FiCheckCircle, FiXCircle, FiClock, FiPlay, FiList } from 'react-icons/fi';

const STATUS_COLORS = {
  draft: 'var(--warning)',
  scheduled: 'var(--primary)',
  active: 'var(--success)',
  completed: 'var(--text-muted)',
};

const STATUS_LABELS = {
  draft: '📝 Draft',
  scheduled: '📅 Scheduled',
  active: '🟢 Active',
  completed: '✅ Completed',
};

export default function ManageExams() {
  const [exams, setExams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [updating, setUpdating] = useState(null);

  const fetchExams = () => {
    setLoading(true);
    API.get('/exams').then(res => { setExams(res.data); setLoading(false); }).catch(() => setLoading(false));
  };

  useEffect(() => { fetchExams(); }, []);

  const changeStatus = async (exam, newStatus) => {
    setUpdating(exam.id);
    try {
      await API.put(`/exams/${exam.id}`, { ...exam, status: newStatus });
      toast.success(`Exam "${exam.title}" is now ${newStatus}!`);
      fetchExams();
    } catch {
      toast.error('Failed to update exam status');
    } finally {
      setUpdating(null);
    }
  };

  const filtered = filter === 'all' ? exams : exams.filter(e => e.status === filter);

  const counts = { all: exams.length, draft: 0, scheduled: 0, active: 0, completed: 0 };
  exams.forEach(e => { if (counts[e.status] !== undefined) counts[e.status]++; });

  if (loading) return <div className="flex-center" style={{ height: '60vh' }}>Loading...</div>;

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '32px 24px' }}>
      <h1 style={{ fontSize: '28px', fontWeight: '900', marginBottom: '8px' }}>📋 Manage Exams</h1>
      <p className="text-muted" style={{ marginBottom: '28px' }}>Review and publish exams submitted by examiners</p>

      {/* Filter Tabs */}
      <div style={{ display: 'flex', gap: '10px', marginBottom: '24px', flexWrap: 'wrap' }}>
        {['all', 'draft', 'scheduled', 'active', 'completed'].map(f => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            style={{
              padding: '8px 18px',
              borderRadius: '20px',
              border: filter === f ? 'none' : '1.5px solid var(--border)',
              background: filter === f ? 'var(--primary)' : 'transparent',
              color: filter === f ? '#fff' : 'var(--text-muted)',
              fontWeight: '600',
              fontSize: '13px',
              cursor: 'pointer',
              transition: 'all 0.2s',
            }}
          >
            {f === 'all' ? 'All' : STATUS_LABELS[f]} ({counts[f]})
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="card flex-center" style={{ height: '200px', color: 'var(--text-muted)' }}>
          No exams found for this filter.
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          {filtered.map(exam => (
            <div
              key={exam.id}
              className="card"
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '16px',
                borderLeft: `4px solid ${STATUS_COLORS[exam.status] || 'var(--border)'}`,
                flexWrap: 'wrap',
              }}
            >
              <div style={{ flex: 1, minWidth: '200px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '6px' }}>
                  <h3 style={{ fontWeight: '700', fontSize: '16px' }}>{exam.title}</h3>
                  <span
                    style={{
                      padding: '2px 10px',
                      borderRadius: '20px',
                      fontSize: '11px',
                      fontWeight: '700',
                      background: `${STATUS_COLORS[exam.status]}22`,
                      color: STATUS_COLORS[exam.status],
                    }}
                  >
                    {exam.status.toUpperCase()}
                  </span>
                </div>
                <p className="text-muted" style={{ fontSize: '13px', marginBottom: '4px' }}>
                  by <strong style={{ color: 'var(--text)' }}>{exam.created_by_name}</strong> · {exam.duration_minutes} min · {exam.total_marks} marks
                </p>
                {exam.start_time && (
                  <p style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                    <FiClock size={11} style={{ marginRight: '4px' }} />
                    {new Date(exam.start_time).toLocaleString('en-IN')} → {exam.end_time ? new Date(exam.end_time).toLocaleString('en-IN') : 'No end time'}
                  </p>
                )}
              </div>

              {/* Action Buttons */}
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                {exam.status === 'draft' && (
                  <>
                    <button
                      className="btn btn-sm"
                      disabled={updating === exam.id}
                      onClick={() => changeStatus(exam, 'scheduled')}
                      style={{ background: 'var(--primary)', color: '#fff', display: 'flex', alignItems: 'center', gap: '6px' }}
                    >
                      <FiCheckCircle /> Approve & Schedule
                    </button>
                    <button
                      className="btn btn-sm"
                      disabled={updating === exam.id}
                      onClick={() => changeStatus(exam, 'active')}
                      style={{ background: 'var(--success)', color: '#fff', display: 'flex', alignItems: 'center', gap: '6px' }}
                    >
                      <FiPlay /> Publish Now
                    </button>
                  </>
                )}
                {exam.status === 'scheduled' && (
                  <>
                    <button
                      className="btn btn-sm"
                      disabled={updating === exam.id}
                      onClick={() => changeStatus(exam, 'active')}
                      style={{ background: 'var(--success)', color: '#fff', display: 'flex', alignItems: 'center', gap: '6px' }}
                    >
                      <FiPlay /> Make Active
                    </button>
                    <button
                      className="btn btn-sm"
                      disabled={updating === exam.id}
                      onClick={() => changeStatus(exam, 'draft')}
                      style={{ background: 'transparent', color: 'var(--warning)', border: '1.5px solid var(--warning)', display: 'flex', alignItems: 'center', gap: '6px' }}
                    >
                      <FiXCircle /> Revert to Draft
                    </button>
                  </>
                )}
                {exam.status === 'active' && (
                  <button
                    className="btn btn-sm"
                    disabled={updating === exam.id}
                    onClick={() => changeStatus(exam, 'completed')}
                    style={{ background: 'transparent', color: 'var(--text-muted)', border: '1.5px solid var(--border)', display: 'flex', alignItems: 'center', gap: '6px' }}
                  >
                    <FiCheckCircle /> Mark Completed
                  </button>
                )}
                {exam.status === 'completed' && (
                  <span style={{ color: 'var(--text-muted)', fontSize: '13px' }}>No actions</span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
