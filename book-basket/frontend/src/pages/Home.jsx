import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import API from '../services/api';
import BookCard from '../components/BookCard';
import styles from './Home.module.css';
import { FiArrowRight, FiBookOpen, FiShoppingBag, FiStar } from 'react-icons/fi';

export default function Home() {
  const [featured, setFeatured] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([API.get('/books/featured'), API.get('/books/categories')])
      .then(([booksRes, catsRes]) => {
        setFeatured(booksRes.data);
        setCategories(catsRes.data);
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className={styles.home}>
      {/* Hero */}
      <section className={styles.hero}>
        <div className={styles.heroContent}>
          <span className={styles.heroTag}><FiBookOpen /> Smart Personalized Bookstore</span>
          <h1 className={styles.heroTitle}>Discover Your Next <span className={styles.highlight}>Favourite Book</span></h1>
          <p className={styles.heroSubtitle}>Explore thousands of books across all genres. Get personalized recommendations tailored just for you.</p>
          <div className={styles.heroActions}>
            <Link to="/books" className="btn btn-primary btn-lg">Browse Books <FiArrowRight /></Link>
            <Link to="/register" className="btn btn-outline btn-lg">Get Started Free</Link>
          </div>
          <div className={styles.heroStats}>
            <div className={styles.stat}><strong>10,000+</strong><span>Books</span></div>
            <div className={styles.stat}><strong>5,000+</strong><span>Happy Readers</span></div>
            <div className={styles.stat}><strong>50+</strong><span>Genres</span></div>
          </div>
        </div>
        <div className={styles.heroVisual}>
          <div className={styles.bookStack}>
            {['📚', '📖', '📕', '📗', '📘'].map((e, i) => (
              <div key={i} className={styles.floatingBook} style={{ '--i': i }}>{e}</div>
            ))}
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className={styles.section}>
        <div className="page-container">
          <div className="flex-between mb-4">
            <h2 className={styles.sectionTitle}>Browse by Category</h2>
            <Link to="/books" className={styles.viewAll}>View All <FiArrowRight /></Link>
          </div>
          <div className={styles.catGrid}>
            {categories.slice(0, 8).map(cat => (
              <Link key={cat.id} to={`/books?category=${cat.id}`} className={styles.catCard}>
                <span className={styles.catIcon}>📚</span>
                <span>{cat.name}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Books */}
      <section className={styles.section}>
        <div className="page-container">
          <div className="flex-between mb-4">
            <h2 className={styles.sectionTitle}>Featured Books</h2>
            <Link to="/books?featured=true" className={styles.viewAll}>View All <FiArrowRight /></Link>
          </div>
          {loading ? (
            <div className={styles.booksGrid}>
              {[...Array(4)].map((_, i) => <div key={i} className={styles.skeleton} />)}
            </div>
          ) : (
            <div className={styles.booksGrid}>
              {featured.map(book => <BookCard key={book.id} book={book} />)}
            </div>
          )}
        </div>
      </section>

      {/* Banner */}
      <section className={styles.banner}>
        <div className="page-container">
          <div className={styles.bannerContent}>
            <FiStar size={40} color="#f59e0b" />
            <div>
              <h2>Become a Member Today</h2>
              <p>Get exclusive deals, personalized recommendations, and early access to new arrivals.</p>
            </div>
            <Link to="/register" className="btn btn-secondary btn-lg">Join Free <FiArrowRight /></Link>
          </div>
        </div>
      </section>
    </div>
  );
}
