import { useEffect, useState, useCallback, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import API from '../../services/api';
import toast from 'react-hot-toast';
import { FiClock, FiAlertTriangle } from 'react-icons/fi';

export default function ExamRoom() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [exam, setExam] = useState(null);
  const [attemptId, setAttemptId] = useState(null);
  const [answers, setAnswers] = useState({});
  const [currentQ, setCurrentQ] = useState(0);
  const [timeLeft, setTimeLeft] = useState(0);
  const [loading, setLoading] = useState(true);
  const [submitted, setSubmitted] = useState(false);
  const [warnings, setWarnings] = useState(0);
  const timerRef = useRef(null);

  // Proctoring: detect tab switch
  useEffect(() => {
    const handleVisibilityChange = async () => {
      if (document.hidden && attemptId) {
        setWarnings(w => w + 1);
        toast.error('⚠️ Warning: Tab switch detected!');
        try {
          await API.post(`/exams/attempt/${attemptId}/proctor`, { event_type: 'tab_switch', details: 'Student switched tab' });
        } catch {}
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, [attemptId]);

  // Fullscreen enforcement
  useEffect(() => {
    if (!exam?.proctoring_enabled) return;
    const handleFullscreenChange = async () => {
      if (!document.fullscreenElement && attemptId && !submitted) {
        setWarnings(w => w + 1);
        toast.error('⚠️ Please stay in fullscreen mode!');
        try {
          await API.post(`/exams/attempt/${attemptId}/proctor`, { event_type: 'fullscreen_exit', details: 'Student exited fullscreen' });
          document.documentElement.requestFullscreen().catch(() => {});
        } catch {}
      }
    };
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
  }, [attemptId, exam, submitted]);

  useEffect(() => {
    const init = async () => {
      try {
        const examRes = await API.get(`/exams/${id}`);
        setExam(examRes.data);
        setTimeLeft(examRes.data.duration_minutes * 60);
        const attemptRes = await API.post(`/exams/${id}/start`);
        setAttemptId(attemptRes.data.attemptId);
        if (examRes.data.proctoring_enabled) {
          document.documentElement.requestFullscreen().catch(() => {});
        }
      } catch (err) {
        toast.error(err.response?.data?.message || 'Cannot start exam');
        navigate('/student');
      } finally { setLoading(false); }
    };
    init();
    return () => { if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); };
  }, [id]);

  useEffect(() => {
    if (timeLeft <= 0 || submitted) return;
    timerRef.current = setInterval(() => {
      setTimeLeft(t => {
        if (t <= 1) { clearInterval(timerRef.current); handleSubmit(true); return 0; }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(timerRef.current);
  }, [timeLeft, submitted, attemptId]);

  const handleSubmit = useCallback(async (auto = false) => {
    if (submitted) return;
    if (!auto && !confirm('Submit exam? You cannot change answers after submission.')) return;
    clearInterval(timerRef.current);
    setSubmitted(true);
    try {
      const answerArr = Object.entries(answers).map(([question_id, data]) => ({ question_id: Number(question_id), ...data }));
      const res = await API.post(`/exams/attempt/${attemptId}/submit`, { answers: answerArr });
      if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
      toast.success(`Exam submitted! Score: ${res.data.score}/${exam?.total_marks}`);
      navigate('/results');
    } catch (err) {
      toast.error('Submission failed');
      setSubmitted(false);
    }
  }, [answers, attemptId, exam, submitted]);

  const formatTime = (s) => `${String(Math.floor(s/60)).padStart(2,'0')}:${String(s%60).padStart(2,'0')}`;

  if (loading) return <div className="flex-center" style={{height:'100vh'}}>Initializing exam...</div>;
  if (!exam) return null;

  const questions = exam.questions || [];
  const q = questions[currentQ];
  const answered = Object.keys(answers).length;
  const isUrgent = timeLeft < 300;

  return (
    <div style={{minHeight:'100vh', background:'var(--bg)', display:'flex', flexDirection:'column'}}>
      {/* Header */}
      <div style={{background:'var(--card)', borderBottom:'1px solid var(--border)', padding:'12px 24px', display:'flex', alignItems:'center', justifyContent:'space-between', position:'sticky', top:0, zIndex:10}}>
        <h2 style={{fontWeight:'800', fontSize:'18px'}}>{exam.title}</h2>
        <div style={{display:'flex', alignItems:'center', gap:'24px'}}>
          {warnings > 0 && <span style={{color:'var(--danger)', fontSize:'14px', fontWeight:'600'}}><FiAlertTriangle /> {warnings} Warning{warnings > 1 ? 's' : ''}</span>}
          <div style={{display:'flex', alignItems:'center', gap:'8px', background: isUrgent ? 'rgba(239,68,68,0.15)' : 'var(--bg2)', border:`1px solid ${isUrgent ? 'var(--danger)' : 'var(--border)'}`, padding:'8px 16px', borderRadius:'8px', color: isUrgent ? 'var(--danger)' : 'var(--text)', fontWeight:'700', fontFamily:'monospace', fontSize:'18px'}}>
            <FiClock /> {formatTime(timeLeft)}
          </div>
          <span className="text-muted" style={{fontSize:'13px'}}>{answered}/{questions.length} answered</span>
          <button className="btn btn-primary" onClick={() => handleSubmit(false)} disabled={submitted}>{submitted ? 'Submitting...' : 'Submit Exam'}</button>
        </div>
      </div>

      {/* Progress bar */}
      <div style={{height:'3px', background:'var(--border)'}}>
        <div style={{height:'100%', background:'var(--primary)', width:`${(answered/questions.length)*100}%`, transition:'width 0.3s'}} />
      </div>

      <div style={{display:'flex', flex:1, maxWidth:'1100px', margin:'0 auto', width:'100%', padding:'24px', gap:'24px'}}>
        {/* Question navigator */}
        <div style={{width:'200px', flexShrink:0}}>
          <p style={{fontSize:'13px', color:'var(--text-muted)', marginBottom:'12px', fontWeight:'600'}}>QUESTIONS</p>
          <div style={{display:'grid', gridTemplateColumns:'repeat(5, 1fr)', gap:'6px'}}>
            {questions.map((_, i) => (
              <button key={i} onClick={() => setCurrentQ(i)} style={{width:'32px', height:'32px', borderRadius:'6px', border:`1px solid ${currentQ === i ? 'var(--primary)' : answers[questions[i]?.id] ? 'var(--success)' : 'var(--border)'}`, background: currentQ === i ? 'var(--primary)' : answers[questions[i]?.id] ? 'rgba(16,185,129,0.15)' : 'var(--bg2)', color: currentQ === i ? '#fff' : 'var(--text)', cursor:'pointer', fontSize:'12px', fontWeight:'600'}}>
                {i + 1}
              </button>
            ))}
          </div>
        </div>

        {/* Main question area */}
        {q && (
          <div style={{flex:1}} className="fade-in">
            <div className="card">
              <div className="flex-between mb-4">
                <span className="text-muted" style={{fontSize:'13px'}}>Question {currentQ + 1} of {questions.length}</span>
                <span className="badge badge-primary">{q.marks} mark{q.marks > 1 ? 's' : ''}</span>
              </div>
              <h3 style={{fontSize:'20px', fontWeight:'700', marginBottom:'28px', lineHeight:'1.5'}}>{q.question_text}</h3>
              {(q.question_type === 'mcq' || q.question_type === 'true_false') && (
                <div style={{display:'flex', flexDirection:'column', gap:'12px'}}>
                  {q.options?.map((opt) => {
                    const selected = answers[q.id]?.selected_option_id === opt.id;
                    return (
                      <label key={opt.id} style={{display:'flex', alignItems:'center', gap:'14px', padding:'16px 20px', background: selected ? 'rgba(14,165,233,0.1)' : 'var(--bg2)', border:`2px solid ${selected ? 'var(--primary)' : 'var(--border)'}`, borderRadius:'10px', cursor:'pointer', transition:'all 0.15s'}}>
                        <input type="radio" name={`q_${q.id}`} checked={selected} onChange={() => setAnswers({...answers, [q.id]: { selected_option_id: opt.id }})} style={{accentColor:'var(--primary)', width:'18px', height:'18px'}} />
                        <span style={{fontSize:'16px'}}>{opt.option_text}</span>
                      </label>
                    );
                  })}
                </div>
              )}
              {q.question_type === 'short' && (
                <textarea className="input" rows={4} placeholder="Type your answer here..." value={answers[q.id]?.text_answer || ''} onChange={e => setAnswers({...answers, [q.id]: { text_answer: e.target.value }})} style={{fontSize:'16px'}} />
              )}
              <div style={{display:'flex', justifyContent:'space-between', marginTop:'32px'}}>
                <button className="btn btn-outline" onClick={() => setCurrentQ(Math.max(0, currentQ-1))} disabled={currentQ === 0}>← Previous</button>
                <button className="btn btn-primary" onClick={() => setCurrentQ(Math.min(questions.length-1, currentQ+1))} disabled={currentQ === questions.length-1}>Next →</button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
