import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import API from '../services/api';
import toast from 'react-hot-toast';
import { FiStar, FiShoppingCart, FiHeart, FiArrowLeft } from 'react-icons/fi';

export default function BookDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [book, setBook] = useState(null);
  const [loading, setLoading] = useState(true);
  const [qty, setQty] = useState(1);
  const [review, setReview] = useState({ rating: 5, comment: '' });

  useEffect(() => {
    API.get(`/books/${id}`).then(res => { setBook(res.data); setLoading(false); });
  }, [id]);

  const addToCart = async () => {
    try {
      await API.post('/cart', { book_id: id, quantity: qty });
      toast.success('Added to cart!');
    } catch { toast.error('Please login first'); }
  };

  const addToWishlist = async () => {
    try {
      const res = await API.post('/cart/wishlist', { book_id: id });
      toast.success(res.data.message);
    } catch { toast.error('Please login first'); }
  };

  const submitReview = async (e) => {
    e.preventDefault();
    try {
      await API.post(`/orders/review/${id}`, review);
      toast.success('Review submitted!');
      const res = await API.get(`/books/${id}`);
      setBook(res.data);
    } catch { toast.error('Please login first'); }
  };

  if (loading) return <div className="flex-center" style={{height:'50vh', fontSize:'24px'}}>📚 Loading...</div>;
  if (!book) return <div className="flex-center" style={{height:'50vh'}}>Book not found</div>;

  return (
    <div style={{maxWidth:'1280px', margin:'0 auto', padding:'32px 24px'}}>
      <button className="btn btn-outline btn-sm mb-4" onClick={() => navigate(-1)}>
        <FiArrowLeft /> Back
      </button>
      <div style={{display:'grid', gridTemplateColumns:'300px 1fr', gap:'40px', alignItems:'start'}}>
        <div>
          <div style={{background:'var(--card)', border:'1px solid var(--border)', borderRadius:'var(--radius)', height:'360px', display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', fontSize:'80px', gap:'16px'}}>
            📚
            <p style={{fontSize:'14px', color:'var(--text-muted)', textAlign:'center', padding:'0 16px'}}>{book.title}</p>
          </div>
        </div>
        <div>
          {book.is_bestseller && <span className="badge badge-warning mb-4" style={{display:'inline-block'}}>Bestseller</span>}
          <h1 style={{fontSize:'32px', fontWeight:'900', marginBottom:'8px'}}>{book.title}</h1>
          <p style={{color:'var(--text-muted)', marginBottom:'12px'}}>by <strong style={{color:'var(--text)'}}>{book.author_name}</strong></p>
          <div className="flex gap-2" style={{marginBottom:'16px', alignItems:'center'}}>
            {[...Array(5)].map((_,i) => <FiStar key={i} fill={i < Math.round(book.rating) ? '#f59e0b' : 'transparent'} color="#f59e0b" />)}
            <span style={{fontSize:'14px'}}>{book.rating || '4.0'} ({book.rating_count || 0} reviews)</span>
          </div>
          <div style={{fontSize:'36px', fontWeight:'900', color:'var(--primary)', marginBottom:'8px'}}>₹{book.price}</div>
          {book.original_price && <p style={{fontSize:'16px', color:'var(--text-muted)', textDecoration:'line-through', marginBottom:'20px'}}>₹{book.original_price}</p>}
          <p style={{color:'var(--text-muted)', lineHeight:'1.8', marginBottom:'24px'}}>{book.description}</p>
          <div style={{display:'flex', gap:'12px', alignItems:'center', marginBottom:'24px'}}>
            <div style={{display:'flex', alignItems:'center', gap:'0', border:'1px solid var(--border)', borderRadius:'8px', overflow:'hidden'}}>
              <button style={{padding:'10px 16px', background:'var(--bg2)', border:'none', color:'var(--text)', cursor:'pointer', fontSize:'18px'}} onClick={() => setQty(Math.max(1, qty-1))}>-</button>
              <span style={{padding:'10px 20px', background:'var(--card)'}}>{qty}</span>
              <button style={{padding:'10px 16px', background:'var(--bg2)', border:'none', color:'var(--text)', cursor:'pointer', fontSize:'18px'}} onClick={() => setQty(qty+1)}>+</button>
            </div>
            <button className="btn btn-primary" onClick={addToCart}><FiShoppingCart /> Add to Cart</button>
            <button className="btn btn-outline" onClick={addToWishlist}><FiHeart /> Wishlist</button>
          </div>
          <div style={{display:'grid', gridTemplateColumns:'repeat(4, 1fr)', gap:'12px', padding:'20px', background:'var(--bg2)', borderRadius:'var(--radius)', marginBottom:'32px'}}>
            {[['Category', book.category_name], ['Pages', book.pages], ['Publisher', book.publisher], ['Language', book.language]].map(([k,v]) => (
              <div key={k}><p style={{fontSize:'12px', color:'var(--text-muted)'}}>{k}</p><p style={{fontWeight:'700'}}>{v || 'N/A'}</p></div>
            ))}
          </div>
          {/* Reviews */}
          <h2 style={{fontSize:'22px', fontWeight:'800', marginBottom:'16px'}}>Customer Reviews</h2>
          {book.reviews?.length === 0 && <p className="text-muted">No reviews yet. Be the first!</p>}
          {book.reviews?.map(r => (
            <div key={r.id} style={{background:'var(--card)', border:'1px solid var(--border)', borderRadius:'var(--radius)', padding:'16px', marginBottom:'12px'}}>
              <div className="flex-between mb-4">
                <strong>{r.user_name}</strong>
                <div className="flex gap-2">{[...Array(5)].map((_,i) => <FiStar key={i} fill={i < r.rating ? '#f59e0b' : 'transparent'} color="#f59e0b" size={13} />)}</div>
              </div>
              <p style={{color:'var(--text-muted)', fontSize:'14px'}}>{r.comment}</p>
            </div>
          ))}
          <form onSubmit={submitReview} style={{marginTop:'24px', background:'var(--card)', border:'1px solid var(--border)', borderRadius:'var(--radius)', padding:'20px'}}>
            <h3 style={{marginBottom:'16px'}}>Write a Review</h3>
            <div style={{marginBottom:'16px'}}>
              <label>Rating</label>
              <select className="input" value={review.rating} onChange={e => setReview({...review, rating: Number(e.target.value)})}>
                {[5,4,3,2,1].map(n => <option key={n} value={n}>{n} Stars</option>)}
              </select>
            </div>
            <div style={{marginBottom:'16px'}}>
              <label>Comment</label>
              <textarea className="input" rows={3} placeholder="Share your thoughts..." value={review.comment} onChange={e => setReview({...review, comment: e.target.value})} />
            </div>
            <button className="btn btn-primary">Submit Review</button>
          </form>
        </div>
      </div>
    </div>
  );
}
