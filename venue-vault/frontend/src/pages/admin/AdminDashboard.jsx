import { useEffect, useState } from 'react';
import API from '../../services/api';
import toast from 'react-hot-toast';
import { FiHome, FiUsers, FiCalendar, FiDollarSign } from 'react-icons/fi';

export default function AdminDashboard() {
  const [data, setData] = useState(null);
  const [venues, setVenues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('overview');

  const fetchAll = async () => {
    const [statsRes, venuesRes] = await Promise.all([API.get('/bookings/admin/stats'), API.get('/venues/admin/all')]);
    setData(statsRes.data); setVenues(venuesRes.data); setLoading(false);
  };
  useEffect(() => { fetchAll(); }, []);

  const approveVenue = async (id, approve) => {
    await API.put(`/venues/${id}/approve`, { approve });
    toast.success(`Venue ${approve ? 'approved' : 'rejected'}`);
    fetchAll();
  };

  if (loading) return <div className="flex-center" style={{height:'60vh'}}>Loading...</div>;

  const statsCards = [
    { icon: <FiHome />, label: 'Approved Venues', value: data.stats.venues, color: 'var(--primary)' },
    { icon: <FiUsers />, label: 'Total Users', value: data.stats.users, color: 'var(--accent)' },
    { icon: <FiCalendar />, label: 'Total Bookings', value: data.stats.bookings, color: '#f59e0b' },
    { icon: <FiDollarSign />, label: 'Revenue', value: `₹${parseFloat(data.stats.revenue || 0).toFixed(0)}`, color: 'var(--success)' },
  ];

  return (
    <div style={{maxWidth:'1280px', margin:'0 auto', padding:'32px 24px'}}>
      <h1 style={{fontSize:'28px', fontWeight:'900', marginBottom:'32px'}}>Admin Dashboard</h1>
      <div className="grid-4" style={{marginBottom:'32px'}}>
        {statsCards.map((s,i) => (
          <div key={i} className="card" style={{display:'flex', alignItems:'center', gap:'16px'}}>
            <div style={{width:'48px', height:'48px', borderRadius:'12px', background:`${s.color}20`, color:s.color, display:'flex', alignItems:'center', justifyContent:'center', fontSize:'22px'}}>{s.icon}</div>
            <div><p className="text-muted" style={{fontSize:'13px'}}>{s.label}</p><p style={{fontSize:'26px', fontWeight:'900'}}>{s.value}</p></div>
          </div>
        ))}
      </div>
      <div style={{display:'flex', gap:'4px', marginBottom:'20px', background:'var(--bg2)', padding:'4px', borderRadius:'10px', width:'fit-content'}}>
        {['overview','venues'].map(t => <button key={t} onClick={()=>setTab(t)} style={{padding:'8px 20px', borderRadius:'8px', border:'none', background: tab===t ? 'var(--primary)' : 'transparent', color: tab===t ? '#fff' : 'var(--text-muted)', cursor:'pointer', fontWeight:'600', textTransform:'capitalize'}}>{t}</button>)}
      </div>
      {tab === 'overview' && (
        <div className="card">
          <h2 style={{fontWeight:'800', marginBottom:'20px'}}>Recent Bookings</h2>
          <table style={{width:'100%', borderCollapse:'collapse'}}>
            <thead><tr style={{borderBottom:'1px solid var(--border)'}}>
              {['Customer','Venue','Date','Amount','Status'].map(h=><th key={h} style={{textAlign:'left', padding:'10px', fontSize:'13px', color:'var(--text-muted)'}}>{h}</th>)}
            </tr></thead>
            <tbody>
              {data.recentBookings.map(b=>(
                <tr key={b.id} style={{borderBottom:'1px solid var(--border)'}}>
                  <td style={{padding:'12px'}}>{b.customer_name}</td>
                  <td style={{padding:'12px', color:'var(--text-muted)', fontSize:'13px'}}>{b.venue_name}</td>
                  <td style={{padding:'12px'}}>{new Date(b.booking_date).toLocaleDateString('en-IN')}</td>
                  <td style={{padding:'12px', color:'var(--primary)', fontWeight:'700'}}>₹{b.total_amount}</td>
                  <td style={{padding:'12px'}}><span className={`badge badge-${b.status==='confirmed'?'success':b.status==='pending'?'warning':'danger'}`}>{b.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {tab === 'venues' && (
        <div className="card">
          <h2 style={{fontWeight:'800', marginBottom:'20px'}}>All Venues</h2>
          <table style={{width:'100%', borderCollapse:'collapse'}}>
            <thead><tr style={{borderBottom:'1px solid var(--border)'}}>
              {['Venue','Owner','City','Price/Day','Status','Action'].map(h=><th key={h} style={{textAlign:'left', padding:'10px', fontSize:'13px', color:'var(--text-muted)'}}>{h}</th>)}
            </tr></thead>
            <tbody>
              {venues.map(v=>(
                <tr key={v.id} style={{borderBottom:'1px solid var(--border)'}}>
                  <td style={{padding:'12px', fontWeight:'600'}}>{v.name}</td>
                  <td style={{padding:'12px', color:'var(--text-muted)', fontSize:'13px'}}>{v.owner_name}</td>
                  <td style={{padding:'12px'}}>{v.city}</td>
                  <td style={{padding:'12px', color:'var(--primary)', fontWeight:'700'}}>₹{v.price_per_day}</td>
                  <td style={{padding:'12px'}}><span className={`badge ${v.is_approved ? 'badge-success' : 'badge-warning'}`}>{v.is_approved ? 'Approved' : 'Pending'}</span></td>
                  <td style={{padding:'12px', display:'flex', gap:'8px'}}>
                    {!v.is_approved && <button className="btn btn-primary btn-sm" onClick={() => approveVenue(v.id, true)}>Approve</button>}
                    {v.is_approved && <button className="btn btn-danger btn-sm" onClick={() => approveVenue(v.id, false)}>Revoke</button>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
