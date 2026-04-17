import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import API from '../services/api';
import toast from 'react-hot-toast';
import { FiMapPin, FiUsers, FiStar, FiCalendar, FiArrowLeft } from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';

export default function VenueDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [venue, setVenue] = useState(null);
  const [loading, setLoading] = useState(true);
  const [booking, setBooking] = useState({ event_name:'', event_type:'', guests_count:'', booking_date:'', start_time:'09:00', end_time:'18:00', special_requests:'' });
  const [bookLoading, setBookLoading] = useState(false);
  const [review, setReview] = useState({ rating: 5, comment: '' });

  useEffect(() => {
    API.get(`/venues/${id}`).then(res => { setVenue(res.data); setLoading(false); });
  }, [id]);

  const handleBook = async (e) => {
    e.preventDefault();
    if (!user) { toast.error('Please login to book'); return navigate('/login'); }
    setBookLoading(true);
    try {
      await API.post('/bookings', { venue_id: id, ...booking });
      toast.success('Booking request sent! Waiting for owner approval.');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Booking failed');
    } finally { setBookLoading(false); }
  };

  const submitReview = async (e) => {
    e.preventDefault();
    try {
      await API.post(`/bookings/review/${id}`, review);
      toast.success('Review submitted!');
      const res = await API.get(`/venues/${id}`);
      setVenue(res.data);
    } catch { toast.error('Please login first'); }
  };

  if (loading) return <div className="flex-center" style={{height:'60vh', fontSize:'24px'}}>🏛️ Loading...</div>;
  if (!venue) return <div className="flex-center" style={{height:'60vh'}}>Venue not found</div>;

  return (
    <div style={{maxWidth:'1280px', margin:'0 auto', padding:'32px 24px'}}>
      <button className="btn btn-outline btn-sm mb-4" onClick={() => navigate(-1)}><FiArrowLeft /> Back</button>
      {/* Banner */}
      <div style={{height:'300px', background:'linear-gradient(135deg, var(--bg2), var(--bg3))', borderRadius:'20px', display:'flex', alignItems:'center', justifyContent:'center', fontSize:'80px', marginBottom:'32px', border:'1px solid var(--border)'}}>🏛️</div>
      <div style={{display:'grid', gridTemplateColumns:'1fr 380px', gap:'32px', alignItems:'start'}}>
        <div>
          <span className="badge badge-primary" style={{marginBottom:'12px', display:'inline-block', textTransform:'capitalize'}}>{venue.type}</span>
          <h1 style={{fontSize:'36px', fontWeight:'900', marginBottom:'8px'}}>{venue.name}</h1>
          <p style={{display:'flex', alignItems:'center', gap:'6px', color:'var(--text-muted)', marginBottom:'12px'}}><FiMapPin /> {venue.address}, {venue.city}, {venue.state}</p>
          <div style={{display:'flex', gap:'20px', marginBottom:'24px'}}>
            <span style={{display:'flex', alignItems:'center', gap:'6px'}}><FiUsers /> {venue.capacity} max guests</span>
            <span style={{display:'flex', alignItems:'center', gap:'6px'}}><FiStar fill="#f59e0b" color="#f59e0b" /> {venue.rating || '4.5'} ({venue.rating_count || 0} reviews)</span>
          </div>
          <p style={{color:'var(--text-muted)', lineHeight:'1.8', marginBottom:'24px'}}>{venue.description}</p>
          {venue.amenities?.length > 0 && (
            <div style={{marginBottom:'24px'}}>
              <h2 style={{fontWeight:'800', marginBottom:'12px'}}>Amenities</h2>
              <div style={{display:'flex', flexWrap:'wrap', gap:'8px'}}>
                {venue.amenities.map(a => <span key={a.id} className="badge badge-primary" style={{padding:'6px 14px'}}>✓ {a.name}</span>)}
              </div>
            </div>
          )}
          {/* Reviews */}
          <h2 style={{fontWeight:'800', marginBottom:'16px'}}>Reviews</h2>
          {venue.reviews?.length === 0 ? <p className="text-muted">No reviews yet</p> :
            venue.reviews?.map(r => (
              <div key={r.id} className="card" style={{marginBottom:'12px'}}>
                <div className="flex-between mb-4"><strong>{r.user_name}</strong>
                  <div className="flex gap-2">{[...Array(5)].map((_,i) => <FiStar key={i} fill={i < r.rating ? '#f59e0b' : 'transparent'} color="#f59e0b" size={13} />)}</div>
                </div>
                <p className="text-muted" style={{fontSize:'14px'}}>{r.comment}</p>
              </div>
            ))
          }
          {user && (
            <form onSubmit={submitReview} className="card" style={{marginTop:'20px'}}>
              <h3 style={{marginBottom:'16px', fontWeight:'700'}}>Write a Review</h3>
              <div style={{marginBottom:'12px'}}>
                <label>Rating</label>
                <select className="input" value={review.rating} onChange={e => setReview({...review, rating: Number(e.target.value)})}>
                  {[5,4,3,2,1].map(n => <option key={n} value={n}>{n} Stars</option>)}
                </select>
              </div>
              <div style={{marginBottom:'12px'}}>
                <label>Comment</label>
                <textarea className="input" rows={3} value={review.comment} onChange={e => setReview({...review, comment: e.target.value})} placeholder="Your experience..." />
              </div>
              <button className="btn btn-primary">Submit Review</button>
            </form>
          )}
        </div>

        {/* Booking form */}
        <div style={{position:'sticky', top:'80px'}}>
          <div style={{fontSize:'28px', fontWeight:'900', color:'var(--primary)', marginBottom:'4px'}}>₹{venue.price_per_day}<span style={{fontSize:'14px', color:'var(--text-muted)', fontWeight:'400'}}> / day</span></div>
          {venue.price_per_hour && <p className="text-muted" style={{marginBottom:'20px'}}>₹{venue.price_per_hour} / hour</p>}
          <form onSubmit={handleBook} className="card" style={{position:'sticky', top:'80px'}}>
            <h3 style={{fontWeight:'800', marginBottom:'20px'}}><FiCalendar /> Book This Venue</h3>
            <div style={{display:'flex', flexDirection:'column', gap:'14px'}}>
              {[['event_name','Event Name','text','e.g. Birthday Party'],['event_type','Event Type','text','e.g. Wedding, Conference'],['guests_count','Number of Guests','number',`Max: ${venue.capacity}`]].map(([key, label, type, ph]) => (
                <div key={key}><label>{label}</label><input className="input" type={type} placeholder={ph} value={booking[key]} onChange={e => setBooking({...booking, [key]: e.target.value})} required /></div>
              ))}
              <div><label>Booking Date</label><input className="input" type="date" min={new Date().toISOString().split('T')[0]} value={booking.booking_date} onChange={e => setBooking({...booking, booking_date: e.target.value})} required /></div>
              <div style={{display:'grid', gridTemplateColumns:'1fr 1fr', gap:'10px'}}>
                <div><label>Start Time</label><input className="input" type="time" value={booking.start_time} onChange={e => setBooking({...booking, start_time: e.target.value})} /></div>
                <div><label>End Time</label><input className="input" type="time" value={booking.end_time} onChange={e => setBooking({...booking, end_time: e.target.value})} /></div>
              </div>
              <div><label>Special Requests</label><textarea className="input" rows={2} value={booking.special_requests} onChange={e => setBooking({...booking, special_requests: e.target.value})} placeholder="Any special requirements..." /></div>
              <div style={{background:'var(--bg2)', padding:'14px', borderRadius:'8px', fontSize:'14px'}}>
                <div className="flex-between"><span className="text-muted">Base Price</span><span>₹{venue.price_per_day}</span></div>
              </div>
              <button className="btn btn-primary btn-lg" style={{justifyContent:'center'}} disabled={bookLoading}>{bookLoading ? 'Sending Request...' : 'Send Booking Request'}</button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
