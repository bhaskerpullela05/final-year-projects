import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../../services/api';
import toast from 'react-hot-toast';
import { FiPlus, FiX } from 'react-icons/fi';

const venueTypes = ['hall','conference','wedding','outdoor','sports','coworking','party','other'];
const amenityOptions = ['Parking','WiFi','AC','Projector','Catering','Sound System','Stage','Lighting','Security','Generator'];

export default function AddVenue() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ name:'', description:'', type:'hall', address:'', city:'', state:'', pincode:'', capacity:'', price_per_hour:'', price_per_day:'', amenities:[] });
  const [loading, setLoading] = useState(false);

  const toggleAmenity = (a) => {
    setForm(f => ({...f, amenities: f.amenities.includes(a) ? f.amenities.filter(x=>x!==a) : [...f.amenities, a]}));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await API.post('/venues', form);
      toast.success('Venue submitted for admin approval!');
      navigate('/owner');
    } catch (err) { toast.error(err.response?.data?.message || 'Error'); }
    finally { setLoading(false); }
  };

  return (
    <div style={{maxWidth:'800px', margin:'0 auto', padding:'32px 24px'}}>
      <h1 style={{fontSize:'28px', fontWeight:'900', marginBottom:'24px'}}><FiPlus /> List Your Venue</h1>
      <form onSubmit={handleSubmit} style={{display:'flex', flexDirection:'column', gap:'20px'}}>
        <div className="card">
          <h2 style={{fontWeight:'700', marginBottom:'20px'}}>Basic Details</h2>
          <div style={{display:'flex', flexDirection:'column', gap:'16px'}}>
            <div><label>Venue Name *</label><input className="input" placeholder="e.g. Grand Royal Ball" value={form.name} onChange={e=>setForm({...form, name:e.target.value})} required /></div>
            <div><label>Type *</label>
              <select className="input" value={form.type} onChange={e=>setForm({...form, type:e.target.value})}>
                {venueTypes.map(t=><option key={t} value={t} style={{textTransform:'capitalize'}}>{t.charAt(0).toUpperCase()+t.slice(1)}</option>)}
              </select>
            </div>
            <div><label>Description</label><textarea className="input" rows={3} placeholder="Describe your venue..." value={form.description} onChange={e=>setForm({...form, description:e.target.value})} /></div>
            <div className="grid-2">
              <div><label>Capacity (guests) *</label><input className="input" type="number" min="1" value={form.capacity} onChange={e=>setForm({...form, capacity:e.target.value})} required /></div>
            </div>
          </div>
        </div>
        <div className="card">
          <h2 style={{fontWeight:'700', marginBottom:'20px'}}>Location</h2>
          <div style={{display:'flex', flexDirection:'column', gap:'16px'}}>
            <div><label>Full Address *</label><textarea className="input" rows={2} value={form.address} onChange={e=>setForm({...form, address:e.target.value})} required /></div>
            <div className="grid-3">
              <div><label>City *</label><input className="input" placeholder="City" value={form.city} onChange={e=>setForm({...form, city:e.target.value})} required /></div>
              <div><label>State *</label><input className="input" placeholder="State" value={form.state} onChange={e=>setForm({...form, state:e.target.value})} required /></div>
              <div><label>Pincode</label><input className="input" placeholder="Pincode" value={form.pincode} onChange={e=>setForm({...form, pincode:e.target.value})} /></div>
            </div>
          </div>
        </div>
        <div className="card">
          <h2 style={{fontWeight:'700', marginBottom:'20px'}}>Pricing</h2>
          <div className="grid-2">
            <div><label>Price per Day (₹) *</label><input className="input" type="number" min="0" placeholder="e.g. 15000" value={form.price_per_day} onChange={e=>setForm({...form, price_per_day:e.target.value})} required /></div>
            <div><label>Price per Hour (₹)</label><input className="input" type="number" min="0" placeholder="e.g. 2000" value={form.price_per_hour} onChange={e=>setForm({...form, price_per_hour:e.target.value})} /></div>
          </div>
        </div>
        <div className="card">
          <h2 style={{fontWeight:'700', marginBottom:'16px'}}>Amenities</h2>
          <div style={{display:'flex', flexWrap:'wrap', gap:'10px'}}>
            {amenityOptions.map(a => (
              <button type="button" key={a} onClick={() => toggleAmenity(a)} style={{padding:'8px 16px', borderRadius:'20px', border:`1.5px solid ${form.amenities.includes(a) ? 'var(--primary)' : 'var(--border)'}`, background: form.amenities.includes(a) ? 'rgba(16,185,129,0.1)' : 'var(--bg2)', color: form.amenities.includes(a) ? 'var(--primary)' : 'var(--text-muted)', cursor:'pointer', fontSize:'14px', fontWeight:'500', display:'flex', alignItems:'center', gap:'6px'}}>
                {form.amenities.includes(a) && '✓'} {a}
              </button>
            ))}
          </div>
        </div>
        <button className="btn btn-primary btn-lg" style={{justifyContent:'center'}} disabled={loading}>{loading ? 'Submitting...' : 'Submit for Approval'}</button>
      </form>
    </div>
  );
}
