import { Link } from 'react-router-dom';
import { FiMonitor, FiArrowRight, FiShield, FiClock, FiBarChart2 } from 'react-icons/fi';
import styles from './Home.module.css';

export default function Home() {
  const features = [
    { icon: <FiShield size={28} />, title: 'AI Proctoring', desc: 'Advanced webcam monitoring, tab-switch detection, and fullscreen enforcement.' },
    { icon: <FiClock size={28} />, title: 'Live Exam Engine', desc: 'Real-time timer, auto-submit, and randomized question ordering.' },
    { icon: <FiBarChart2 size={28} />, title: 'Instant Results', desc: 'Automated grading, detailed scorecards, and rank lists.' },
  ];

  return (
    <div className={styles.home}>
      <section className={styles.hero}>
        <div className={styles.heroContent}>
          <span className={styles.heroTag}>🖥️ Fully Automated Examination System</span>
          <h1 className={styles.heroTitle}>Conduct Exams with <span className={styles.highlight}>Intelligence & Security</span></h1>
          <p className={styles.heroSubtitle}>ExamEase provides a complete online examination platform with AI-powered proctoring, automated grading, and comprehensive analytics.</p>
          <div className={styles.heroActions}>
            <Link to="/register" className="btn btn-primary btn-lg">Get Started <FiArrowRight /></Link>
            <Link to="/login" className="btn btn-outline btn-lg">Sign In</Link>
          </div>
          <div className={styles.heroStats}>
            <div className={styles.stat}><strong>500+</strong><span>Exams Conducted</span></div>
            <div className={styles.stat}><strong>10,000+</strong><span>Students</span></div>
            <div className={styles.stat}><strong>99%</strong><span>Accuracy</span></div>
          </div>
        </div>
        <div className={styles.heroVisual}>
          <div className={styles.examCard}>
            <div className={styles.examHeader}><FiMonitor size={20} /> Live Exam Session</div>
            <div className={styles.examProgress}><div className={styles.examProgressBar} /></div>
            <div className={styles.examBars}>
              {[70, 45, 90, 60, 80].map((w, i) => <div key={i} className={styles.examBar} style={{'--w': w + '%'}} />)}
            </div>
            <div className={styles.examStatus}>🟢 Proctoring Active</div>
          </div>
        </div>
      </section>

      <section className={styles.features}>
        <div className="page-container">
          <h2 className={styles.sectionTitle} style={{textAlign:'center', marginBottom:'40px'}}>Why Choose ExamEase?</h2>
          <div className="grid-3">
            {features.map((f, i) => (
              <div key={i} className="card" style={{textAlign:'center', padding:'36px 24px'}}>
                <div style={{width:'64px', height:'64px', background:'rgba(14,165,233,0.1)', border:'1px solid rgba(14,165,233,0.2)', borderRadius:'16px', display:'flex', alignItems:'center', justifyContent:'center', margin:'0 auto 20px', color:'var(--primary)'}}>{f.icon}</div>
                <h3 style={{fontWeight:'800', marginBottom:'10px'}}>{f.title}</h3>
                <p className="text-muted">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className={styles.roles}>
        <div className="page-container">
          <h2 className={styles.sectionTitle} style={{textAlign:'center', marginBottom:'40px'}}>Who Uses ExamEase?</h2>
          <div className="grid-3">
            {[['👨‍🎓 Student', 'Take exams securely, view results instantly, track progress.', '/register'],
              ['👨‍🏫 Examiner', 'Create exams, add questions, monitor results.', '/register'],
              ['👨‍💼 Admin', 'Manage users, oversee exams, view analytics.', '/login']].map(([title, desc, link]) => (
              <div key={title} className="card" style={{textAlign:'center'}}>
                <h3 style={{fontSize:'22px', fontWeight:'800', marginBottom:'12px'}}>{title}</h3>
                <p className="text-muted" style={{marginBottom:'20px'}}>{desc}</p>
                <Link to={link} className="btn btn-outline" style={{width:'100%', justifyContent:'center'}}>Get Started <FiArrowRight /></Link>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
