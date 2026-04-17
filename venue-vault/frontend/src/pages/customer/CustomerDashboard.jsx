import { useEffect, useState } from 'react';
import API from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';
import { FiCalendar, FiMapPin } from 'react-icons/fi';

const statusColors = { pending:'pending', confirmed:'success', rejected:'danger', cancelled:'danger', completed:'primary' };

export default function CustomerDashboard() {
  const { user } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchBookings = () => {
    API.get('/bookings/my').then(res => { setBookings(res.data); setLoading(false); });
  };
  useEffect(() => { fetchBookings(); }, []);

  const cancel = async (id) => {
    if (!confirm('Cancel this booking?')) return;
    await API.put(`/bookings/${id}/cancel`);
    toast.success('Booking cancelled');
    fetchBookings();
  };

  const stats = [
    ['All Bookings', bookings.length, '📋'],
    ['Confirmed', bookings.filter(b=>b.status==='confirmed').length, '✅'],
    ['Pending', bookings.filter(b=>b.status==='pending').length, '⏳'],
    ['Completed', bookings.filter(b=>b.status==='completed').length, '🎉'],
  ];

  if (loading) return <div className="flex-center" style={{height:'60vh'}}>Loading...</div>;

  return (
    <div style={{maxWidth:'1000px', margin:'0 auto', padding:'32px 24px'}}>
      <h1 style={{fontSize:'28px', fontWeight:'900', marginBottom:'8px'}}>Welcome, {user.name}!</h1>
      <p className="text-muted" style={{marginBottom:'32px'}}>Manage your bookings</p>
      <div className="grid-4" style={{marginBottom:'32px'}}>
        {stats.map(([label, val, icon]) => (
          <div key={label} className="card" style={{textAlign:'center', padding:'20px'}}>
            <p style={{fontSize:'28px', marginBottom:'8px'}}>{icon}</p>
            <p style={{fontSize:'26px', fontWeight:'900', color:'var(--primary)'}}>{val}</p>
            <p className="text-muted" style={{fontSize:'13px'}}>{label}</p>
          </div>
        ))}
      </div>
      <h2 style={{fontWeight:'800', marginBottom:'16px'}}>My Bookings</h2>
      {bookings.length === 0 ? (
        <div className="text-center card" style={{padding:'60px'}}>
          <p style={{fontSize:'48px'}}>📭</p>
          <p className="text-muted" style={{marginTop:'12px'}}>No bookings yet. Browse venues to make your first booking!</p>
        </div>
      ) : bookings.map(b => (
        <div key={b.id} className="card" style={{marginBottom:'12px', display:'flex', alignItems:'center', justifyContent:'space-between', borderLeft:`4px solid var(--${statusColors[b.status] || 'border'})`}}>
          <div style={{flex:1}}>
            <h3 style={{fontWeight:'700', marginBottom:'4px'}}>{b.venue_name}</h3>
            <p style={{display:'flex', alignItems:'center', gap:'6px', color:'var(--text-muted)', fontSize:'13px', marginBottom:'4px'}}><FiMapPin size={13} />{b.city}</p>
            <p style={{display:'flex', alignItems:'center', gap:'6px', color:'var(--text-muted)', fontSize:'13px'}}><FiCalendar size={13} />{new Date(b.booking_date).toLocaleDateString('en-IN', {dateStyle:'long'})} · {b.start_time} - {b.end_time}</p>
            {b.event_name && <p style={{fontSize:'13px', marginTop:'4px', color:'var(--text-muted)'}}>Event: <strong style={{color:'var(--text)'}}>{b.event_name}</strong></p>}
          </div>
          <div style={{textAlign:'right', display:'flex', flexDirection:'column', alignItems:'flex-end', gap:'10px'}}>
            <span className={`badge badge-${statusColors[b.status] || 'primary'}`}>{b.status?.toUpperCase()}</span>
            <p style={{fontWeight:'800', color:'var(--primary)'}}>₹{b.total_amount}</p>
            {b.status === 'pending' && <button className="btn btn-danger btn-sm" onClick={() => cancel(b.id)}>Cancel</button>}
          </div>
        </div>
      ))}
    </div>
  );
}
