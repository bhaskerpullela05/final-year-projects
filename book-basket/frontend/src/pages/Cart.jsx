import { useEffect, useState } from 'react';
import API from '../services/api';
import toast from 'react-hot-toast';
import { FiTrash2, FiPlus, FiMinus, FiShoppingBag } from 'react-icons/fi';
import { Link } from 'react-router-dom';

export default function Cart() {
  const [cart, setCart] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchCart = async () => {
    const res = await API.get('/cart');
    setCart(res.data);
    setLoading(false);
  };

  useEffect(() => { fetchCart(); }, []);

  const updateQty = async (id, qty) => {
    await API.put(`/cart/${id}`, { quantity: qty });
    fetchCart();
  };

  const remove = async (id) => {
    await API.delete(`/cart/${id}`);
    toast.success('Removed from cart');
    fetchCart();
  };

  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  if (loading) return <div className="flex-center" style={{height:'50vh'}}>Loading cart...</div>;

  return (
    <div style={{maxWidth:'1100px', margin:'0 auto', padding:'32px 24px'}}>
      <h1 style={{fontSize:'30px', fontWeight:'900', marginBottom:'24px'}}><FiShoppingBag /> My Cart</h1>
      {cart.length === 0 ? (
        <div className="text-center" style={{padding:'80px 0'}}>
          <p style={{fontSize:'60px'}}>🛒</p>
          <p style={{color:'var(--text-muted)', margin:'12px 0 24px'}}>Your cart is empty</p>
          <Link to="/books" className="btn btn-primary">Browse Books</Link>
        </div>
      ) : (
        <div style={{display:'grid', gridTemplateColumns:'1fr 300px', gap:'32px', alignItems:'start'}}>
          <div style={{display:'flex', flexDirection:'column', gap:'12px'}}>
            {cart.map(item => (
              <div key={item.id} style={{display:'flex', gap:'16px', background:'var(--card)', border:'1px solid var(--border)', borderRadius:'var(--radius)', padding:'16px', alignItems:'center'}}>
                <div style={{width:'56px', height:'56px', background:'var(--bg2)', borderRadius:'8px', display:'flex', alignItems:'center', justifyContent:'center', fontSize:'24px'}}>📚</div>
                <div style={{flex:1}}>
                  <h3 style={{fontWeight:'700', marginBottom:'4px'}}>{item.title}</h3>
                  <p style={{color:'var(--primary)', fontWeight:'800'}}>₹{item.price}</p>
                </div>
                <div style={{display:'flex', alignItems:'center', gap:'8px', border:'1px solid var(--border)', borderRadius:'8px', overflow:'hidden'}}>
                  <button style={{padding:'8px 12px', background:'var(--bg2)', border:'none', color:'var(--text)', cursor:'pointer'}} onClick={() => updateQty(item.id, item.quantity - 1)}>−</button>
                  <span style={{padding:'8px 14px'}}>{item.quantity}</span>
                  <button style={{padding:'8px 12px', background:'var(--bg2)', border:'none', color:'var(--text)', cursor:'pointer'}} onClick={() => updateQty(item.id, item.quantity + 1)}>+</button>
                </div>
                <p style={{fontWeight:'800', minWidth:'70px', textAlign:'right'}}>₹{(item.price * item.quantity).toFixed(2)}</p>
                <button className="btn btn-danger btn-sm" onClick={() => remove(item.id)}><FiTrash2 /></button>
              </div>
            ))}
          </div>
          <div style={{background:'var(--card)', border:'1px solid var(--border)', borderRadius:'var(--radius)', padding:'24px', position:'sticky', top:'80px'}}>
            <h2 style={{fontWeight:'800', marginBottom:'20px'}}>Order Summary</h2>
            {cart.map(item => (
              <div key={item.id} className="flex-between" style={{marginBottom:'10px', fontSize:'14px'}}>
                <span className="text-muted">{item.title} × {item.quantity}</span>
                <span>₹{(item.price * item.quantity).toFixed(2)}</span>
              </div>
            ))}
            <div style={{borderTop:'1px solid var(--border)', margin:'16px 0', paddingTop:'16px'}}>
              <div className="flex-between" style={{fontSize:'22px', fontWeight:'900'}}>
                <span>Total</span>
                <span style={{color:'var(--primary)'}}>₹{total.toFixed(2)}</span>
              </div>
            </div>
            <Link to="/checkout" className="btn btn-primary" style={{width:'100%', justifyContent:'center', marginTop:'16px'}}>Proceed to Checkout</Link>
          </div>
        </div>
      )}
    </div>
  );
}
