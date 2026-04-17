import { useEffect, useState } from 'react';
import API from '../services/api';
import { FiHeart, FiShoppingCart, FiTrash2 } from 'react-icons/fi';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';

export default function Wishlist() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchWishlist = () => {
    API.get('/cart/wishlist').then(res => { setItems(res.data); setLoading(false); });
  };
  useEffect(() => { fetchWishlist(); }, []);

  const remove = async (bookId) => {
    await API.post('/cart/wishlist', { book_id: bookId });
    toast.success('Removed from wishlist');
    fetchWishlist();
  };

  const addToCart = async (bookId) => {
    try { await API.post('/cart', { book_id: bookId, quantity: 1 }); toast.success('Added to cart!'); }
    catch { toast.error('Error adding to cart'); }
  };

  if (loading) return <div className="flex-center" style={{height:'50vh'}}>Loading...</div>;

  return (
    <div style={{maxWidth:'1100px', margin:'0 auto', padding:'32px 24px'}}>
      <h1 style={{fontSize:'30px', fontWeight:'900', marginBottom:'24px'}}><FiHeart /> My Wishlist</h1>
      {items.length === 0 ? (
        <div className="text-center" style={{padding:'80px 0'}}>
          <p style={{fontSize:'60px'}}>💝</p>
          <p className="text-muted" style={{marginTop:'12px'}}>Your wishlist is empty</p>
          <Link to="/books" className="btn btn-primary" style={{marginTop:'20px'}}>Browse Books</Link>
        </div>
      ) : (
        <div style={{display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(220px, 1fr))', gap:'20px'}}>
          {items.map(item => (
            <div key={item.id} className="card" style={{padding:'0', overflow:'hidden'}}>
              <Link to={`/books/${item.book_id}`}>
                <div style={{height:'180px', background:'var(--bg2)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:'56px'}}>📚</div>
              </Link>
              <div style={{padding:'16px'}}>
                <h3 style={{fontWeight:'700', fontSize:'15px', marginBottom:'4px'}}>{item.title}</h3>
                <p style={{color:'var(--primary)', fontWeight:'800', fontSize:'18px', marginBottom:'12px'}}>₹{item.price}</p>
                <div style={{display:'flex', gap:'8px'}}>
                  <button className="btn btn-primary btn-sm" style={{flex:1, justifyContent:'center'}} onClick={() => addToCart(item.book_id)}><FiShoppingCart /> Cart</button>
                  <button className="btn btn-danger btn-sm" onClick={() => remove(item.book_id)}><FiTrash2 /></button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
