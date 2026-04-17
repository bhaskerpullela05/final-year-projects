import { Link } from 'react-router-dom';
import styles from './BookCard.module.css';
import { FiShoppingCart, FiHeart, FiStar } from 'react-icons/fi';
import API from '../services/api';
import toast from 'react-hot-toast';

export default function BookCard({ book }) {
  const discount = book.original_price
    ? Math.round(((book.original_price - book.price) / book.original_price) * 100)
    : 0;

  const addToCart = async (e) => {
    e.preventDefault();
    try {
      await API.post('/cart', { book_id: book.id, quantity: 1 });
      toast.success('Added to cart!');
    } catch { toast.error('Please login to add to cart'); }
  };

  const addToWishlist = async (e) => {
    e.preventDefault();
    try {
      await API.post('/cart/wishlist', { book_id: book.id });
      toast.success('Wishlist updated!');
    } catch { toast.error('Please login'); }
  };

  return (
    <Link to={`/books/${book.id}`} className={styles.card}>
      <div className={styles.imageWrapper}>
        <div className={styles.coverPlaceholder}>
          <span>📚</span>
          <span className={styles.bookTitle}>{book.title}</span>
        </div>
        {discount > 0 && <span className={styles.discount}>-{discount}%</span>}
        {book.is_bestseller && <span className={styles.bestseller}>Bestseller</span>}
        <div className={styles.actions}>
          <button className={styles.actionBtn} onClick={addToCart} title="Add to Cart"><FiShoppingCart /></button>
          <button className={styles.actionBtn} onClick={addToWishlist} title="Wishlist"><FiHeart /></button>
        </div>
      </div>
      <div className={styles.info}>
        <h3 className={styles.title}>{book.title}</h3>
        <p className={styles.author}>{book.author_name}</p>
        <div className={styles.rating}>
          <FiStar fill="#f59e0b" color="#f59e0b" size={13} />
          <span>{book.rating || '4.0'}</span>
          <span className="text-muted">({book.rating_count || 0})</span>
        </div>
        <div className={styles.prices}>
          <span className={styles.price}>₹{book.price}</span>
          {book.original_price && <span className={styles.originalPrice}>₹{book.original_price}</span>}
        </div>
      </div>
    </Link>
  );
}
