import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import API from '../../services/api';
import toast from 'react-hot-toast';

const statusOptions = ['draft','scheduled','active','completed'];

export default function ExamDetail() {
  const { id } = useParams();
  const [exam, setExam] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetch = () => {
    API.get(`/exams/${id}`).then(res => { setExam(res.data); setLoading(false); });
  };
  useEffect(() => { fetch(); }, [id]);

  const changeStatus = async (status) => {
    await API.put(`/exams/${id}`, { ...exam, status });
    toast.success(`Exam status set to ${status}`);
    fetch();
  };

  if (loading) return <div className="flex-center" style={{height:'60vh'}}>Loading...</div>;
  if (!exam) return null;

  return (
    <div style={{maxWidth:'900px', margin:'0 auto', padding:'32px 24px'}}>
      <div className="flex-between mb-4">
        <div>
          <h1 style={{fontSize:'28px', fontWeight:'900'}}>{exam.title}</h1>
          <p className="text-muted">{exam.description}</p>
        </div>
        <div style={{display:'flex', gap:'10px', flexWrap:'wrap'}}>
          {statusOptions.map(s => (
            <button key={s} className={`btn btn-sm ${exam.status === s ? 'btn-primary' : 'btn-outline'}`} onClick={() => changeStatus(s)}>{s}</button>
          ))}
        </div>
      </div>
      <div className="grid-4" style={{marginBottom:'24px'}}>
        {[['⏱️', `${exam.duration_minutes} min`, 'Duration'], ['📊', `${exam.total_marks}`, 'Total Marks'], ['✅', `${exam.pass_marks}`, 'Pass Marks'], ['❓', `${exam.questions?.length || 0}`, 'Questions']].map(([icon, val, label]) => (
          <div key={label} className="card" style={{textAlign:'center', padding:'16px'}}>
            <p style={{fontSize:'24px'}}>{icon}</p>
            <p style={{fontWeight:'900', fontSize:'22px'}}>{val}</p>
            <p className="text-muted" style={{fontSize:'12px'}}>{label}</p>
          </div>
        ))}
      </div>
      <div className="card">
        <h2 style={{fontWeight:'800', marginBottom:'16px'}}>Questions ({exam.questions?.length})</h2>
        {exam.questions?.length === 0 ? <p className="text-muted">No questions added yet.</p> :
          exam.questions?.map((q, i) => (
            <div key={q.id} style={{padding:'16px', background:'var(--bg2)', borderRadius:'10px', marginBottom:'10px', border:'1px solid var(--border)'}}>
              <div className="flex-between mb-4">
                <p style={{fontWeight:'700'}}><span className="text-muted">Q{i+1}.</span> {q.question_text}</p>
                <div style={{display:'flex', gap:'8px'}}>
                  <span className="badge badge-primary">{q.marks} mark{q.marks > 1 ? 's' : ''}</span>
                  <span className="badge badge-warning">{q.question_type}</span>
                </div>
              </div>
              {q.options?.length > 0 && (
                <div style={{display:'grid', gridTemplateColumns:'1fr 1fr', gap:'6px'}}>
                  {q.options.map(opt => (
                    <div key={opt.id} style={{padding:'8px 12px', background: opt.is_correct ? 'rgba(16,185,129,0.1)' : 'var(--bg3)', border:`1px solid ${opt.is_correct ? 'var(--success)' : 'var(--border)'}`, borderRadius:'6px', fontSize:'13px', display:'flex', alignItems:'center', gap:'6px'}}>
                      {opt.is_correct && <span style={{color:'var(--success)'}}>✓</span>} {opt.option_text}
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))
        }
      </div>
    </div>
  );
}
