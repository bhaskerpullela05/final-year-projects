import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import API from '../services/api';
import VenueCard from '../components/VenueCard';
import { FiSearch, FiFilter } from 'react-icons/fi';

const venueTypes = ['hall','conference','wedding','outdoor','sports','coworking','party','other'];

export default function VenueListing() {
  const [venues, setVenues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchParams] = useSearchParams();
  const [filters, setFilters] = useState({
    search: searchParams.get('search') || '',
    type: searchParams.get('type') || '',
    city: searchParams.get('city') || '',
    sort: '',
    min_price: '',
    max_price: '',
    capacity: '',
  });

  const fetchVenues = async (f = filters) => {
    setLoading(true);
    try {
      const params = new URLSearchParams(Object.fromEntries(Object.entries(f).filter(([,v]) => v)));
      const res = await API.get(`/venues?${params}`);
      setVenues(res.data);
    } finally { setLoading(false); }
  };

  useEffect(() => { fetchVenues(); }, []);

  const handleSearch = (e) => { e.preventDefault(); fetchVenues(); };

  return (
    <div style={{maxWidth:'1280px', margin:'0 auto', padding:'32px 24px'}}>
      <h1 style={{fontSize:'32px', fontWeight:'900', marginBottom:'24px'}}>Browse Venues</h1>
      <div style={{display:'flex', gap:'12px', flexWrap:'wrap', marginBottom:'24px'}}>
        <form onSubmit={handleSearch} style={{display:'flex', gap:'10px', flex:1, minWidth:'260px'}}>
          <div style={{position:'relative', flex:1}}>
            <FiSearch style={{position:'absolute', left:'14px', top:'50%', transform:'translateY(-50%)', color:'var(--text-muted)'}} />
            <input className="input" style={{paddingLeft:'42px'}} placeholder="Search venues or city..." value={filters.search} onChange={e => setFilters({...filters, search: e.target.value})} />
          </div>
          <button className="btn btn-primary" type="submit"><FiSearch /></button>
        </form>
        <select className="input" style={{width:'160px'}} value={filters.type} onChange={e => { const f = {...filters, type: e.target.value}; setFilters(f); fetchVenues(f); }}>
          <option value="">All Types</option>
          {venueTypes.map(t => <option key={t} value={t} style={{textTransform:'capitalize'}}>{t}</option>)}
        </select>
        <select className="input" style={{width:'160px'}} value={filters.sort} onChange={e => { const f = {...filters, sort: e.target.value}; setFilters(f); fetchVenues(f); }}>
          <option value="">Sort By</option>
          <option value="price_asc">Price: Low to High</option>
          <option value="price_desc">Price: High to Low</option>
          <option value="rating">Top Rated</option>
        </select>
        <input className="input" style={{width:'130px'}} type="number" placeholder="Min ₹" value={filters.min_price} onChange={e => setFilters({...filters, min_price: e.target.value})} />
        <input className="input" style={{width:'130px'}} type="number" placeholder="Max ₹" value={filters.max_price} onChange={e => setFilters({...filters, max_price: e.target.value})} />
        <input className="input" style={{width:'140px'}} type="number" placeholder="Min Capacity" value={filters.capacity} onChange={e => setFilters({...filters, capacity: e.target.value})} />
      </div>
      {loading ? (
        <div className="grid-3">{[...Array(6)].map((_,i) => <div key={i} style={{height:'280px', background:'var(--card)', borderRadius:'var(--radius)'}} />)}</div>
      ) : venues.length === 0 ? (
        <div className="text-center" style={{padding:'80px 0'}}>
          <p style={{fontSize:'48px'}}>🏛️</p>
          <p className="text-muted" style={{marginTop:'12px'}}>No venues found</p>
        </div>
      ) : (
        <>
          <p className="text-muted mb-4">{venues.length} venues found</p>
          <div className="grid-3">{venues.map(venue => <VenueCard key={venue.id} venue={venue} />)}</div>
        </>
      )}
    </div>
  );
}
