import { Link } from 'react-router-dom';
import { FiMapPin, FiUsers, FiStar } from 'react-icons/fi';
import styles from './VenueCard.module.css';

export default function VenueCard({ venue }) {
  return (
    <Link to={`/venues/${venue.id}`} className={styles.card}>
      <div className={styles.image}>
        <span className={styles.typeTag}>{venue.type}</span>
        <span style={{fontSize:'56px'}}>🏛️</span>
      </div>
      <div className={styles.info}>
        <h3 className={styles.name}>{venue.name}</h3>
        <p className={styles.location}><FiMapPin size={13} /> {venue.city}, {venue.state}</p>
        <div className={styles.meta}>
          <span><FiUsers size={13} /> {venue.capacity} guests</span>
          <span><FiStar size={13} fill="#f59e0b" color="#f59e0b" /> {venue.rating || '4.5'}</span>
        </div>
        <div className={styles.price}>
          <span className={styles.priceMain}>₹{venue.price_per_day}</span>
          <span className={styles.priceSub}>/ day</span>
        </div>
      </div>
    </Link>
  );
}
