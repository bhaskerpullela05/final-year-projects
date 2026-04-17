import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import API from '../../services/api';
import toast from 'react-hot-toast';
import { FiPlus, FiEye, FiCheckCircle, FiXCircle } from 'react-icons/fi';

export default function OwnerDashboard() {
  const [venues, setVenues] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [tab, setTab] = useState('venues');
  const [loading, setLoading] = useState(true);

  const fetchAll = async () => {
    const [vRes, bRes] = await Promise.all([API.get('/venues/owner/my'), API.get('/bookings/owner')]);
    setVenues(vRes.data); setBookings(bRes.data); setLoading(false);
  };
  useEffect(() => { fetchAll(); }, []);

  const updateStatus = async (id, status) => {
    await API.put(`/bookings/${id}/status`, { status });
    toast.success(`Booking ${status}`);
    fetchAll();
  };

  const revenue = bookings.filter(b=>b.status==='confirmed').reduce((s,b)=>s+parseFloat(b.total_amount),0);

  if (loading) return <div className="flex-center" style={{height:'60vh'}}>Loading...</div>;

  return (
    <div style={{maxWidth:'1100px', margin:'0 auto', padding:'32px 24px'}}>
      <div className="flex-between mb-4">
        <h1 style={{fontSize:'28px', fontWeight:'900'}}>Owner Dashboard</h1>
        <Link to="/owner/add-venue" className="btn btn-primary"><FiPlus /> Add Venue</Link>
      </div>
      <div className="grid-4" style={{marginBottom:'32px'}}>
        {[['🏛️','My Venues',venues.length],['✅','Confirmed',bookings.filter(b=>b.status==='confirmed').length],['⏳','Pending',bookings.filter(b=>b.status==='pending').length],['💰','Revenue',`₹${revenue.toFixed(0)}`]].map(([icon,label,val]) => (
          <div key={label} className="card" style={{textAlign:'center'}}>
            <p style={{fontSize:'28px', marginBottom:'8px'}}>{icon}</p>
            <p style={{fontSize:'26px', fontWeight:'900', color:'var(--primary)'}}>{val}</p>
            <p className="text-muted" style={{fontSize:'13px'}}>{label}</p>
          </div>
        ))}
      </div>
      <div style={{display:'flex', gap:'4px', marginBottom:'20px', background:'var(--bg2)', padding:'4px', borderRadius:'10px', width:'fit-content'}}>
        {['venues','bookings'].map(t => <button key={t} onClick={()=>setTab(t)} style={{padding:'8px 20px', borderRadius:'8px', border:'none', background: tab===t ? 'var(--primary)' : 'transparent', color: tab===t ? '#fff' : 'var(--text-muted)', cursor:'pointer', fontWeight:'600', textTransform:'capitalize'}}>{t}</button>)}
      </div>

      {tab === 'venues' && (
        <div style={{display:'flex', flexDirection:'column', gap:'12px'}}>
          {venues.length === 0 ? <p className="text-muted text-center" style={{padding:'40px'}}>No venues listed yet.</p> :
            venues.map(v => (
              <div key={v.id} className="card" style={{display:'flex', alignItems:'center', justifyContent:'space-between'}}>
                <div>
                  <h3 style={{fontWeight:'700', marginBottom:'4px'}}>{v.name}</h3>
                  <p className="text-muted" style={{fontSize:'13px'}}>{v.city} · {v.type} · {v.capacity} guests · ₹{v.price_per_day}/day</p>
                </div>
                <div style={{display:'flex', gap:'10px', alignItems:'center'}}>
                  <span className={`badge ${v.is_approved ? 'badge-success' : 'badge-warning'}`}>{v.is_approved ? 'Approved' : 'Pending Approval'}</span>
                  <Link to={`/venues/${v.id}`} className="btn btn-outline btn-sm"><FiEye /></Link>
                </div>
              </div>
            ))
          }
        </div>
      )}

      {tab === 'bookings' && (
        <div style={{display:'flex', flexDirection:'column', gap:'12px'}}>
          {bookings.length === 0 ? <p className="text-muted text-center" style={{padding:'40px'}}>No bookings yet.</p> :
            bookings.map(b => (
              <div key={b.id} className="card" style={{display:'flex', alignItems:'center', justifyContent:'space-between'}}>
                <div style={{flex:1}}>
                  <h3 style={{fontWeight:'700', marginBottom:'2px'}}>{b.venue_name}</h3>
                  <p style={{fontSize:'13px', color:'var(--text-muted)'}}>{b.customer_name} · {new Date(b.booking_date).toLocaleDateString('en-IN')} · {b.event_type || 'N/A'}</p>
                  <p style={{fontSize:'13px', color:'var(--primary)', fontWeight:'700'}}>₹{b.total_amount}</p>
                </div>
                <div style={{display:'flex', gap:'8px', alignItems:'center'}}>
                  <span className={`badge badge-${b.status === 'confirmed' ? 'success' : b.status === 'pending' ? 'pending' : 'danger'}`}>{b.status}</span>
                  {b.status === 'pending' && (
                    <>
                      <button className="btn btn-success btn-sm" onClick={() => updateStatus(b.id, 'confirmed')}><FiCheckCircle /> Confirm</button>
                      <button className="btn btn-danger btn-sm" onClick={() => updateStatus(b.id, 'rejected')}><FiXCircle /></button>
                    </>
                  )}
                </div>
              </div>
            ))
          }
        </div>
      )}
    </div>
  );
}
