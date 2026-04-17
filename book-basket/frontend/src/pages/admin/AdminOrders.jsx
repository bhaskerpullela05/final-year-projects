import { useEffect, useState } from 'react';
import API from '../../services/api';
import toast from 'react-hot-toast';

const statuses = ['pending','confirmed','shipped','delivered','cancelled'];

export default function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { API.get('/orders/admin/all').then(res => { setOrders(res.data); setLoading(false); }); }, []);

  const updateStatus = async (id, status) => {
    await API.put(`/orders/${id}/status`, { status });
    toast.success('Status updated!');
    setOrders(orders.map(o => o.id === id ? { ...o, status } : o));
  };

  if (loading) return <div className="flex-center" style={{height:'50vh'}}>Loading...</div>;

  return (
    <div style={{maxWidth:'1280px', margin:'0 auto', padding:'32px 24px'}}>
      <h1 style={{fontSize:'30px', fontWeight:'900', marginBottom:'24px'}}>Manage Orders</h1>
      <div className="card">
        <table style={{width:'100%', borderCollapse:'collapse'}}>
          <thead>
            <tr style={{borderBottom:'1px solid var(--border)'}}>
              {['Order','Customer','Amount','Payment','Status','Actions'].map(h => <th key={h} style={{textAlign:'left', padding:'10px', fontSize:'13px', color:'var(--text-muted)'}}>{h}</th>)}
            </tr>
          </thead>
          <tbody>
            {orders.map(order => (
              <tr key={order.id} style={{borderBottom:'1px solid var(--border)'}}>
                <td style={{padding:'12px'}}><strong>#BB{order.id}</strong><br/><span style={{fontSize:'12px', color:'var(--text-muted)'}}>{new Date(order.created_at).toLocaleDateString()}</span></td>
                <td style={{padding:'12px'}}>{order.user_name}<br/><span style={{fontSize:'12px', color:'var(--text-muted)'}}>{order.email}</span></td>
                <td style={{padding:'12px', color:'var(--primary)', fontWeight:'700'}}>₹{order.total_amount}</td>
                <td style={{padding:'12px', textTransform:'uppercase', fontSize:'13px'}}>{order.payment_method}<br/><span className={`badge badge-${order.payment_status === 'paid' ? 'success' : 'warning'}`}>{order.payment_status}</span></td>
                <td style={{padding:'12px'}}><span className={`badge badge-${order.status === 'delivered' ? 'success' : order.status === 'cancelled' ? 'danger' : 'warning'}`}>{order.status}</span></td>
                <td style={{padding:'12px'}}>
                  <select className="input" style={{width:'140px', padding:'6px 10px', fontSize:'13px'}} value={order.status} onChange={e => updateStatus(order.id, e.target.value)}>
                    {statuses.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
