import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import API from '../services/api';
import VenueCard from '../components/VenueCard';
import styles from './Home.module.css';
import { FiArrowRight, FiSearch, FiMapPin } from 'react-icons/fi';

const venueTypes = [
  {type:'wedding', icon:'💒', label:'Wedding Halls'},
  {type:'conference', icon:'🏢', label:'Conference'},
  {type:'outdoor', icon:'🌿', label:'Outdoor'},
  {type:'party', icon:'🎉', label:'Party'},
  {type:'sports', icon:'⚽', label:'Sports'},
  {type:'coworking', icon:'💻', label:'Coworking'},
];

export default function Home() {
  const [featured, setFeatured] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    API.get('/venues?limit=6').then(res => { setFeatured(res.data); setLoading(false); });
  }, []);

  return (
    <div className={styles.home}>
      <section className={styles.hero}>
        <div className={styles.heroContent}>
          <span className={styles.heroTag}><FiMapPin /> Smart Venue Booking Platform</span>
          <h1 className={styles.heroTitle}>Find the <span className={styles.highlight}>Perfect Venue</span> for Every Occasion</h1>
          <p className={styles.heroSubtitle}>Browse and book halls, event spaces, conference rooms, and more — all in one place.</p>
          <form className={styles.searchBox} onSubmit={e => { e.preventDefault(); window.location.href = `/venues?search=${search}`; }}>
            <FiSearch style={{color:'var(--text-muted)', flexShrink:0}} size={20} />
            <input placeholder="Search venues by name, city, or type..." value={search} onChange={e => setSearch(e.target.value)} />
            <button className="btn btn-primary" type="submit">Search</button>
          </form>
          <div className={styles.heroStats}>
            <div className={styles.stat}><strong>200+</strong><span>Venues</span></div>
            <div className={styles.stat}><strong>50+</strong><span>Cities</span></div>
            <div className={styles.stat}><strong>1,000+</strong><span>Bookings</span></div>
          </div>
        </div>
      </section>

      <section className={styles.section}>
        <div className="page-container">
          <h2 className={styles.sectionTitle} style={{marginBottom:'24px'}}>Browse by Type</h2>
          <div className={styles.typeGrid}>
            {venueTypes.map(v => (
              <Link key={v.type} to={`/venues?type=${v.type}`} className={styles.typeCard}>
                <span style={{fontSize:'36px'}}>{v.icon}</span>
                <span>{v.label}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className={styles.section} style={{background:'var(--bg2)', padding:'60px 0'}}>
        <div className="page-container">
          <div className="flex-between mb-4">
            <h2 className={styles.sectionTitle}>Featured Venues</h2>
            <Link to="/venues" className={styles.viewAll}>View All <FiArrowRight /></Link>
          </div>
          {loading ? (
            <div className="grid-3">
              {[...Array(6)].map((_,i) => <div key={i} style={{height:'280px', background:'var(--card)', borderRadius:'var(--radius)', animation:'shimmer 1.5s infinite'}} />)}
            </div>
          ) : (
            <div className="grid-3">
              {featured.map(venue => <VenueCard key={venue.id} venue={venue} />)}
            </div>
          )}
        </div>
      </section>

      <section className={styles.section}>
        <div className="page-container">
          <div style={{display:'grid', gridTemplateColumns:'1fr 1fr', gap:'32px', alignItems:'center'}}>
            <div>
              <h2 style={{fontSize:'32px', fontWeight:'900', marginBottom:'16px'}}>Own a venue? <span style={{color:'var(--primary)'}}>List it here.</span></h2>
              <p className="text-muted" style={{marginBottom:'24px', lineHeight:'1.8'}}>Join thousands of venue owners who are growing their business with VenueVault. Simple listing, powerful booking management, real-time notifications.</p>
              <Link to="/register" className="btn btn-primary btn-lg">List Your Venue <FiArrowRight /></Link>
            </div>
            <div style={{background:'var(--card)', border:'1px solid var(--border)', borderRadius:'20px', padding:'32px', textAlign:'center'}}>
              <p style={{fontSize:'48px', marginBottom:'16px'}}>🏛️</p>
              <div style={{display:'flex', flexDirection:'column', gap:'12px'}}>
                {['✅ Free Listing', '✅ Instant Notifications', '✅ Easy Booking Management', '✅ No Commission Fees'].map(f => <p key={f} style={{fontWeight:'600'}}>{f}</p>)}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
