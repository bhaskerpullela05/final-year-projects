import { useEffect, useState } from 'react';
import API from '../services/api';
import { FiPackage } from 'react-icons/fi';

const statusColors = { pending:'warning', confirmed:'primary', shipped:'primary', delivered:'success', cancelled:'danger' };

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { API.get('/orders/my').then(res => { setOrders(res.data); setLoading(false); }); }, []);

  if (loading) return <div className="flex-center" style={{height:'50vh'}}>Loading orders...</div>;

  return (
    <div style={{maxWidth:'900px', margin:'0 auto', padding:'32px 24px'}}>
      <h1 style={{fontSize:'30px', fontWeight:'900', marginBottom:'24px'}}><FiPackage /> My Orders</h1>
      {orders.length === 0 ? (
        <div className="text-center" style={{padding:'80px 0'}}>
          <p style={{fontSize:'60px'}}>📦</p>
          <p style={{color:'var(--text-muted)', marginTop:'12px'}}>No orders yet</p>
        </div>
      ) : orders.map(order => (
        <div key={order.id} className="card" style={{marginBottom:'16px'}}>
          <div className="flex-between mb-4">
            <div>
              <h3 style={{fontWeight:'700'}}>Order #{order.id}</h3>
              <p className="text-muted">{new Date(order.created_at).toLocaleDateString('en-IN', {dateStyle:'long'})}</p>
            </div>
            <div style={{textAlign:'right'}}>
              <span className={`badge badge-${statusColors[order.status] || 'primary'}`}>{order.status?.toUpperCase()}</span>
              <p style={{fontWeight:'800', fontSize:'20px', color:'var(--primary)', marginTop:'4px'}}>₹{order.total_amount}</p>
            </div>
          </div>
          <p className="text-muted" style={{fontSize:'14px'}}><strong>Books:</strong> {order.book_titles || 'N/A'}</p>
          <p className="text-muted" style={{fontSize:'14px', marginTop:'4px'}}><strong>Payment:</strong> {order.payment_method?.toUpperCase()} · {order.payment_status}</p>
        </div>
      ))}
    </div>
  );
}
