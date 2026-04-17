import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import API from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { FiPlus, FiEdit, FiTrash2, FiEye, FiUsers } from 'react-icons/fi';
import toast from 'react-hot-toast';

export default function ExaminerDashboard() {
  const { user } = useAuth();
  const [exams, setExams] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchExams = () => {
    API.get('/exams').then(res => { setExams(res.data); setLoading(false); });
  };
  useEffect(() => { fetchExams(); }, []);

  const deleteExam = async (id) => {
    if (!confirm('Delete this exam?')) return;
    await API.delete(`/exams/${id}`);
    toast.success('Exam deleted');
    fetchExams();
  };

  const statusColor = { draft:'warning', scheduled:'primary', active:'success', completed:'primary' };

  if (loading) return <div className="flex-center" style={{height:'60vh'}}>Loading...</div>;

  return (
    <div style={{maxWidth:'1100px', margin:'0 auto', padding:'32px 24px'}}>
      <div className="flex-between mb-4">
        <div>
          <h1 style={{fontSize:'30px', fontWeight:'900'}}>Examiner Panel</h1>
          <p className="text-muted">Manage your exams and questions</p>
        </div>
        <Link to="/examiner/create" className="btn btn-primary"><FiPlus /> Create Exam</Link>
      </div>
      <div className="grid-3" style={{marginBottom:'32px'}}>
        {[['Total Exams', exams.length, '#0ea5e9'], ['Active', exams.filter(e=>e.status==='active').length, '#10b981'], ['Completed', exams.filter(e=>e.status==='completed').length, '#8b5cf6']].map(([label, val, color]) => (
          <div key={label} className="card" style={{textAlign:'center'}}>
            <p style={{fontSize:'36px', fontWeight:'900', color}}>{val}</p>
            <p className="text-muted" style={{fontSize:'14px'}}>{label}</p>
          </div>
        ))}
      </div>
      <div className="card">
        <h2 style={{fontWeight:'800', marginBottom:'20px'}}>Your Exams</h2>
        {exams.length === 0 ? <p className="text-muted text-center" style={{padding:'40px'}}>No exams yet. Create your first exam!</p> : (
          <div style={{display:'flex', flexDirection:'column', gap:'12px'}}>
            {exams.map(exam => (
              <div key={exam.id} style={{display:'flex', alignItems:'center', justifyContent:'space-between', padding:'16px', background:'var(--bg2)', borderRadius:'10px', border:'1px solid var(--border)'}}>
                <div style={{flex:1}}>
                  <h3 style={{fontWeight:'700', marginBottom:'4px'}}>{exam.title}</h3>
                  <p className="text-muted" style={{fontSize:'13px'}}>{exam.duration_minutes} min · {exam.total_marks} marks · Pass: {exam.pass_marks}</p>
                </div>
                <div style={{display:'flex', alignItems:'center', gap:'12px'}}>
                  <span className={`badge badge-${statusColor[exam.status] || 'primary'}`}>{exam.status?.toUpperCase()}</span>
                  <Link to={`/examiner/exam/${exam.id}`} className="btn btn-outline btn-sm"><FiEye /></Link>
                  <button className="btn btn-danger btn-sm" onClick={() => deleteExam(exam.id)}><FiTrash2 /></button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
