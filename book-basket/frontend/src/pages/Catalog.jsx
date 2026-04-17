import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import API from '../services/api';
import BookCard from '../components/BookCard';
import { FiSearch, FiFilter } from 'react-icons/fi';

export default function Catalog() {
  const [books, setBooks] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchParams, setSearchParams] = useSearchParams();
  const [filters, setFilters] = useState({
    search: searchParams.get('search') || '',
    category: searchParams.get('category') || '',
    sort: searchParams.get('sort') || '',
    featured: searchParams.get('featured') || '',
  });

  const fetchBooks = async (f = filters) => {
    setLoading(true);
    try {
      const params = new URLSearchParams(Object.fromEntries(Object.entries(f).filter(([,v]) => v)));
      const res = await API.get(`/books?${params}`);
      setBooks(res.data);
    } finally { setLoading(false); }
  };

  useEffect(() => {
    API.get('/books/categories').then(res => setCategories(res.data));
    fetchBooks();
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    fetchBooks();
  };

  return (
    <div style={{maxWidth:'1280px', margin:'0 auto', padding:'32px 24px'}}>
      <h1 style={{fontSize:'32px', fontWeight:'900', marginBottom:'24px'}}>Browse All Books</h1>
      <div style={{display:'flex', gap:'16px', marginBottom:'24px', flexWrap:'wrap'}}>
        <form onSubmit={handleSearch} style={{flex:1, display:'flex', gap:'10px', minWidth:'280px'}}>
          <div style={{position:'relative', flex:1}}>
            <FiSearch style={{position:'absolute', left:'14px', top:'50%', transform:'translateY(-50%)', color:'var(--text-muted)'}} />
            <input className="input" style={{paddingLeft:'42px'}} placeholder="Search books, authors..."
              value={filters.search} onChange={e => setFilters({...filters, search: e.target.value})} />
          </div>
          <button className="btn btn-primary" type="submit"><FiSearch /> Search</button>
        </form>
        <select className="input" style={{width:'180px'}} value={filters.category} onChange={e => { const f = {...filters, category: e.target.value}; setFilters(f); fetchBooks(f); }}>
          <option value="">All Categories</option>
          {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        <select className="input" style={{width:'160px'}} value={filters.sort} onChange={e => { const f = {...filters, sort: e.target.value}; setFilters(f); fetchBooks(f); }}>
          <option value="">Latest</option>
          <option value="price_asc">Price: Low to High</option>
          <option value="price_desc">Price: High to Low</option>
          <option value="rating">Top Rated</option>
        </select>
      </div>
      {loading ? (
        <div style={{display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(200px, 1fr))', gap:'20px'}}>
          {[...Array(12)].map((_,i) => <div key={i} style={{height:'300px', background:'var(--card)', borderRadius:'var(--radius)', animation:'shimmer 1.5s infinite'}} />)}
        </div>
      ) : books.length === 0 ? (
        <div className="text-center" style={{padding:'60px 0'}}>
          <p style={{fontSize:'48px'}}>📭</p>
          <p style={{color:'var(--text-muted)', marginTop:'12px'}}>No books found matching your criteria</p>
        </div>
      ) : (
        <>
          <p className="text-muted mb-4">{books.length} books found</p>
          <div style={{display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(200px, 1fr))', gap:'20px'}}>
            {books.map(book => <BookCard key={book.id} book={book} />)}
          </div>
        </>
      )}
    </div>
  );
}
