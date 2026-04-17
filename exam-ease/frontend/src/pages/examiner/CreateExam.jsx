import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../../services/api';
import toast from 'react-hot-toast';
import { FiPlus, FiTrash2 } from 'react-icons/fi';

const emptyQuestion = { question_text:'', question_type:'mcq', marks:1, options:[{text:'',is_correct:false},{text:'',is_correct:false},{text:'',is_correct:false},{text:'',is_correct:false}] };

export default function CreateExam() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [examId, setExamId] = useState(null);
  const [examForm, setExamForm] = useState({ title:'', description:'', duration_minutes:60, total_marks:100, pass_marks:40, start_time:'', end_time:'', proctoring_enabled:true, randomize_questions:true, show_result_immediately:true });
  const [questions, setQuestions] = useState([{ ...emptyQuestion }]);
  const [loading, setLoading] = useState(false);

  const handleExamSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await API.post('/exams', examForm);
      setExamId(res.data.id);
      toast.success('Exam created! Now add questions.');
      setStep(2);
    } catch (err) { toast.error(err.response?.data?.message || 'Error'); }
    finally { setLoading(false); }
  };

  const addQuestion = () => setQuestions([...questions, { ...emptyQuestion, options: [{text:'',is_correct:false},{text:'',is_correct:false},{text:'',is_correct:false},{text:'',is_correct:false}] }]);
  const removeQuestion = (i) => setQuestions(questions.filter((_,idx) => idx !== i));

  const handleQType = (i, type) => {
    const updated = [...questions];
    if (type === 'true_false') {
      updated[i] = { ...updated[i], question_type: type, options: [{text:'True',is_correct:true},{text:'False',is_correct:false}] };
    } else if (type === 'short') {
      updated[i] = { ...updated[i], question_type: type, options: [] };
    } else {
      updated[i] = { ...updated[i], question_type: type, options: [{text:'',is_correct:false},{text:'',is_correct:false},{text:'',is_correct:false},{text:'',is_correct:false}] };
    }
    setQuestions(updated);
  };

  const handleSubmitQuestions = async () => {
    setLoading(true);
    try {
      for (let i = 0; i < questions.length; i++) {
        const q = questions[i];
        if (!q.question_text.trim()) continue;
        await API.post(`/exams/${examId}/questions`, { question_text: q.question_text, question_type: q.question_type, marks: q.marks, order_no: i, options: q.options });
      }
      toast.success('All questions saved! Exam is ready.');
      navigate(`/examiner/exam/${examId}`);
    } catch (err) { toast.error('Error saving questions'); }
    finally { setLoading(false); }
  };

  return (
    <div style={{maxWidth:'900px', margin:'0 auto', padding:'32px 24px'}}>
      <div style={{display:'flex', gap:'16px', marginBottom:'32px', alignItems:'center'}}>
        {[1, 2].map(s => (
          <div key={s} style={{display:'flex', alignItems:'center', gap:'10px'}}>
            <div style={{width:'32px', height:'32px', borderRadius:'50%', background: step >= s ? 'var(--primary)' : 'var(--border)', display:'flex', alignItems:'center', justifyContent:'center', fontWeight:'700', fontSize:'14px', color: step >= s ? '#fff' : 'var(--text-muted)'}}>{s}</div>
            <span style={{fontWeight:'600', color: step >= s ? 'var(--text)' : 'var(--text-muted)', fontSize:'14px'}}>{s === 1 ? 'Exam Details' : 'Add Questions'}</span>
            {s < 2 && <div style={{width:'40px', height:'2px', background: step > s ? 'var(--primary)' : 'var(--border)'}} />}
          </div>
        ))}
      </div>

      {step === 1 && (
        <form onSubmit={handleExamSubmit} className="card">
          <h2 style={{fontWeight:'800', marginBottom:'24px'}}>Exam Details</h2>
          <div style={{display:'flex', flexDirection:'column', gap:'16px'}}>
            <div><label>Exam Title *</label><input className="input" placeholder="e.g. Mathematics Mid-term" value={examForm.title} onChange={e => setExamForm({...examForm, title: e.target.value})} required /></div>
            <div><label>Description</label><textarea className="input" rows={2} placeholder="Brief description of the exam" value={examForm.description} onChange={e => setExamForm({...examForm, description: e.target.value})} /></div>
            <div className="grid-3">
              <div><label>Duration (min)</label><input className="input" type="number" min="1" value={examForm.duration_minutes} onChange={e => setExamForm({...examForm, duration_minutes: Number(e.target.value)})} /></div>
              <div><label>Total Marks</label><input className="input" type="number" min="1" value={examForm.total_marks} onChange={e => setExamForm({...examForm, total_marks: Number(e.target.value)})} /></div>
              <div><label>Pass Marks</label><input className="input" type="number" min="1" value={examForm.pass_marks} onChange={e => setExamForm({...examForm, pass_marks: Number(e.target.value)})} /></div>
            </div>
            <div className="grid-2">
              <div><label>Start Time</label><input className="input" type="datetime-local" value={examForm.start_time} onChange={e => setExamForm({...examForm, start_time: e.target.value})} /></div>
              <div><label>End Time</label><input className="input" type="datetime-local" value={examForm.end_time} onChange={e => setExamForm({...examForm, end_time: e.target.value})} /></div>
            </div>
            <div style={{display:'flex', gap:'24px', padding:'16px', background:'var(--bg2)', borderRadius:'8px'}}>
              {[['proctoring_enabled','🔒 Enable Proctoring'], ['randomize_questions','🔀 Randomize Questions'], ['show_result_immediately','⚡ Show Result Immediately']].map(([key, label]) => (
                <label key={key} style={{display:'flex', alignItems:'center', gap:'8px', cursor:'pointer', fontWeight:'500', fontSize:'14px'}}>
                  <input type="checkbox" checked={examForm[key]} onChange={e => setExamForm({...examForm, [key]: e.target.checked})} style={{accentColor:'var(--primary)', width:'16px', height:'16px'}} />
                  {label}
                </label>
              ))}
            </div>
            <button className="btn btn-primary btn-lg" style={{justifyContent:'center'}} disabled={loading}>{loading ? 'Creating...' : 'Create Exam & Add Questions →'}</button>
          </div>
        </form>
      )}

      {step === 2 && (
        <div>
          <h2 style={{fontWeight:'800', marginBottom:'24px'}}>Add Questions</h2>
          {questions.map((q, qi) => (
            <div key={qi} className="card" style={{marginBottom:'16px'}}>
              <div className="flex-between mb-4">
                <h3 style={{fontWeight:'700'}}>Question {qi + 1}</h3>
                {questions.length > 1 && <button className="btn btn-danger btn-sm" onClick={() => removeQuestion(qi)}><FiTrash2 /></button>}
              </div>
              <div style={{display:'flex', gap:'12px', marginBottom:'12px'}}>
                <div style={{flex:3}}>
                  <label>Type</label>
                  <select className="input" value={q.question_type} onChange={e => handleQType(qi, e.target.value)}>
                    <option value="mcq">Multiple Choice</option>
                    <option value="true_false">True/False</option>
                    <option value="short">Short Answer</option>
                  </select>
                </div>
                <div style={{flex:1}}>
                  <label>Marks</label>
                  <input className="input" type="number" min="1" value={q.marks} onChange={e => { const u=[...questions]; u[qi]={...u[qi], marks:Number(e.target.value)}; setQuestions(u); }} />
                </div>
              </div>
              <div style={{marginBottom:'16px'}}>
                <label>Question</label>
                <textarea className="input" rows={2} placeholder="Enter your question..." value={q.question_text} onChange={e => { const u=[...questions]; u[qi]={...u[qi], question_text:e.target.value}; setQuestions(u); }} />
              </div>
              {q.question_type !== 'short' && q.options.map((opt, oi) => (
                <div key={oi} style={{display:'flex', alignItems:'center', gap:'10px', marginBottom:'8px'}}>
                  <input type={q.question_type === 'true_false' ? 'radio' : 'checkbox'} name={`correct_${qi}`} checked={opt.is_correct} onChange={e => { const u=[...questions]; if(q.question_type==='mcq') u[qi].options.forEach(o=>o.is_correct=false); u[qi].options[oi]={...u[qi].options[oi], is_correct:e.target.checked}; setQuestions(u); }} style={{accentColor:'var(--success)', width:'18px', height:'18px'}} />
                  <input className="input" placeholder={`Option ${oi+1}`} value={opt.text} onChange={e => { const u=[...questions]; u[qi].options[oi]={...u[qi].options[oi], text:e.target.value}; setQuestions(u); }} style={{flex:1}} readOnly={q.question_type==='true_false'} />
                  {opt.is_correct && <span style={{color:'var(--success)', fontSize:'12px', fontWeight:'600', whiteSpace:'nowrap'}}>✓ Correct</span>}
                </div>
              ))}
            </div>
          ))}
          <div style={{display:'flex', gap:'12px'}}>
            <button className="btn btn-outline" onClick={addQuestion}><FiPlus /> Add Question</button>
            <button className="btn btn-primary" onClick={handleSubmitQuestions} disabled={loading}>{loading ? 'Saving...' : 'Save All & Finish'}</button>
          </div>
        </div>
      )}
    </div>
  );
}
