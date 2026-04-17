import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import API from '../../services/api';
import { FiBook, FiUsers, FiShoppingBag, FiDollarSign, FiPackage } from 'react-icons/fi';

export default function AdminDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    API.get('/orders/admin/stats').then(res => { setData(res.data); setLoading(false); });
  }, []);

  if (loading) return <div className="flex-center" style={{height:'60vh'}}>Loading...</div>;

  const stats = [
    { label: 'Total Books', value: data.stats.books, icon: <FiBook />, color: 'var(--primary)' },
    { label: 'Total Users', value: data.stats.users, icon: <FiUsers />, color: '#10b981' },
    { label: 'Total Orders', value: data.stats.orders, icon: <FiShoppingBag />, color: '#f59e0b' },
    { label: 'Revenue', value: `₹${data.stats.revenue}`, icon: <FiDollarSign />, color: '#ec4899' },
  ];

  return (
    <div style={{maxWidth:'1280px', margin:'0 auto', padding:'32px 24px'}}>
      <div className="flex-between mb-4">
        <h1 style={{fontSize:'30px', fontWeight:'900'}}>Admin Dashboard</h1>
        <div style={{display:'flex', gap:'12px'}}>
          <Link to="/admin/books" className="btn btn-primary btn-sm"><FiBook /> Manage Books</Link>
          <Link to="/admin/orders" className="btn btn-outline btn-sm"><FiPackage /> Manage Orders</Link>
        </div>
      </div>
      <div className="grid-4" style={{marginBottom:'32px'}}>
        {stats.map((s, i) => (
          <div key={i} className="card" style={{display:'flex', alignItems:'center', gap:'16px'}}>
            <div style={{width:'48px', height:'48px', borderRadius:'12px', background:`${s.color}20`, color:s.color, display:'flex', alignItems:'center', justifyContent:'center', fontSize:'22px'}}>{s.icon}</div>
            <div><p className="text-muted" style={{fontSize:'13px'}}>{s.label}</p><p style={{fontSize:'26px', fontWeight:'900'}}>{s.value}</p></div>
          </div>
        ))}
      </div>
      <div className="card">
        <h2 style={{fontWeight:'800', marginBottom:'20px'}}>Recent Orders</h2>
        <table style={{width:'100%', borderCollapse:'collapse'}}>
          <thead>
            <tr style={{borderBottom:'1px solid var(--border)'}}>
              {['Order ID','Customer','Amount','Status','Date'].map(h => <th key={h} style={{textAlign:'left', padding:'10px', fontSize:'13px', color:'var(--text-muted)'}}>{h}</th>)}
            </tr>
          </thead>
          <tbody>
            {data.recentOrders.map(order => (
              <tr key={order.id} style={{borderBottom:'1px solid var(--border)'}}>
                <td style={{padding:'12px'}}>#BB{order.id}</td>
                <td style={{padding:'12px'}}>{order.user_name}</td>
                <td style={{padding:'12px', color:'var(--primary)', fontWeight:'700'}}>₹{order.total_amount}</td>
                <td style={{padding:'12px'}}><span className={`badge badge-${order.status === 'delivered' ? 'success' : order.status === 'cancelled' ? 'danger' : 'warning'}`}>{order.status}</span></td>
                <td style={{padding:'12px', color:'var(--text-muted)', fontSize:'13px'}}>{new Date(order.created_at).toLocaleDateString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
