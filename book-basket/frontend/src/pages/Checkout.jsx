import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../services/api';
import toast from 'react-hot-toast';

export default function Checkout() {
  const [cart, setCart] = useState([]);
  const [form, setForm] = useState({ shipping_address: '', payment_method: 'cod' });
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => { API.get('/cart').then(res => setCart(res.data)); }, []);

  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await API.post('/orders', form);
      toast.success('Order placed successfully!');
      navigate('/orders');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Order failed');
    } finally { setLoading(false); }
  };

  return (
    <div style={{maxWidth:'900px', margin:'0 auto', padding:'32px 24px'}}>
      <h1 style={{fontSize:'30px', fontWeight:'900', marginBottom:'24px'}}>Checkout</h1>
      <div style={{display:'grid', gridTemplateColumns:'1fr 320px', gap:'32px', alignItems:'start'}}>
        <form onSubmit={handleSubmit} style={{display:'flex', flexDirection:'column', gap:'20px'}}>
          <div className="card">
            <h2 style={{marginBottom:'20px', fontWeight:'700'}}>Shipping Details</h2>
            <label>Delivery Address</label>
            <textarea className="input" rows={4} placeholder="Enter your full delivery address..." required
              value={form.shipping_address} onChange={e => setForm({...form, shipping_address: e.target.value})} />
          </div>
          <div className="card">
            <h2 style={{marginBottom:'20px', fontWeight:'700'}}>Payment Method</h2>
            {[['cod','💵 Cash on Delivery'], ['online','💳 Online Payment']].map(([val, label]) => (
              <label key={val} style={{display:'flex', alignItems:'center', gap:'12px', padding:'14px', background: form.payment_method === val ? 'rgba(108,63,207,0.1)' : 'var(--bg2)', border:`2px solid ${form.payment_method === val ? 'var(--primary)' : 'var(--border)'}`, borderRadius:'8px', cursor:'pointer', marginBottom:'10px', fontSize:'15px', fontWeight:'500'}}>
                <input type="radio" name="payment" value={val} checked={form.payment_method === val} onChange={() => setForm({...form, payment_method: val})} style={{accentColor:'var(--primary)'}} />
                {label}
              </label>
            ))}
          </div>
          <button className="btn btn-primary btn-lg" style={{justifyContent:'center'}} disabled={loading}>
            {loading ? 'Placing Order...' : `Place Order — ₹${total.toFixed(2)}`}
          </button>
        </form>
        <div className="card" style={{position:'sticky', top:'80px'}}>
          <h3 style={{fontWeight:'700', marginBottom:'16px'}}>Order Items</h3>
          {cart.map(item => (
            <div key={item.id} className="flex-between" style={{marginBottom:'10px', fontSize:'14px'}}>
              <span className="text-muted">{item.title} × {item.quantity}</span>
              <span>₹{(item.price * item.quantity).toFixed(2)}</span>
            </div>
          ))}
          <div style={{borderTop:'1px solid var(--border)', margin:'16px 0', paddingTop:'16px', fontSize:'20px', fontWeight:'900'}} className="flex-between">
            <span>Total</span><span style={{color:'var(--primary)'}}>₹{total.toFixed(2)}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
